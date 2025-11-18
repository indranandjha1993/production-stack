import { useState, useEffect } from 'react';
import { getEnv } from '@/lib/env';
import type { VapiInstance, VapiState, VapiMessage, VapiError, UseVapiReturn } from '@/types/vapi';

// Global state management for VAPI
let globalVapiInstance: VapiInstance | null = null;
let globalVapiPromise: Promise<VapiInstance> | null = null;
let isInitializing = false;

// Global state that all components can subscribe to
const globalState: VapiState = {
  isConnected: false,
  isConnecting: false,
  isSpeaking: false,
  transcript: [],
  error: null,
  listeners: new Set<() => void>()
};

const updateGlobalState = (updates: Partial<Omit<VapiState, 'listeners'>>) => {
  Object.assign(globalState, updates);
  globalState.listeners.forEach(listener => listener());
};

// Debug logging function - only logs in development
const debugLog = (message: string, data?: unknown) => {
  if (process.env.NODE_ENV === 'development') {
    console.log(`[VAPI Debug] ${message}`, data || '');
  }
};

export function useVapi(): UseVapiReturn {
  const [, forceUpdate] = useState({});
  const rerender = () => forceUpdate({});

  useEffect(() => {
    // Subscribe to global state changes
    globalState.listeners.add(rerender);
    
    const initVapi = async () => {
      // Early return if already initialized
      if (globalVapiInstance) {
        debugLog('VAPI already initialized');
        return;
      }
      
      // Wait for existing initialization promise
      if (globalVapiPromise) {
        debugLog('Waiting for existing initialization');
        await globalVapiPromise;
        return;
      }

      // Create the promise immediately to prevent race conditions
      globalVapiPromise = (async () => {
        // Double-check after promise creation
        if (globalVapiInstance) return globalVapiInstance;
        
        if (isInitializing) {
          // Wait for the other initialization to complete
          await new Promise(resolve => setTimeout(resolve, 50));
          if (globalVapiInstance) return globalVapiInstance;
        }

        isInitializing = true;
        debugLog('Starting VAPI initialization');

        try {
          // Get validated environment variables
          const env = getEnv();
          const apiKey = env.VAPI_API_KEY;
          const assistantId = env.VAPI_ASSISTANT_ID;

          if (!apiKey || !assistantId) {
            throw new Error('VAPI configuration missing. Please check environment variables.');
          }

          debugLog('Environment check passed', {
            hasApiKey: !!apiKey,
            hasAssistantId: !!assistantId
          });

          const { default: Vapi } = await import('@vapi-ai/web');
          debugLog('VAPI module imported successfully');
          
          const vapiInstance = new Vapi(apiKey);
          debugLog('VAPI instance created');
          
          // Enhanced event listeners with debugging
          vapiInstance.on('call-start', () => {
            debugLog('Call started successfully');
            updateGlobalState({
              isConnected: true,
              isConnecting: false,
              error: null
            });
          });

          vapiInstance.on('call-end', () => {
            debugLog('Call ended');
            updateGlobalState({
              isConnected: false,
              isConnecting: false,
              isSpeaking: false
            });
          });

          vapiInstance.on('speech-start', () => {
            debugLog('Speech started');
            updateGlobalState({ isSpeaking: true });
          });

          vapiInstance.on('speech-end', () => {
            debugLog('Speech ended');
            updateGlobalState({ isSpeaking: false });
          });

          vapiInstance.on('message', (message: VapiMessage) => {
            debugLog('Message received', message);
            if (message.type === 'transcript' && message.role && message.transcript) {
              updateGlobalState({
                transcript: [...globalState.transcript, {
                  role: message.role,
                  text: message.transcript
                }]
              });
            }
          });

          // Enhanced error handling with retry logic
          vapiInstance.on('error', (error: VapiError) => {
            debugLog('VAPI Error occurred', error);
            
            let errorMessage = 'Voice call failed';
            let canRetry = false;
            
            if (error.message) {
              errorMessage = error.message;
            } else if (typeof error === 'string') {
              errorMessage = error;
            }
            
            // Categorize errors and determine retry capability
            if (errorMessage.includes('Permission denied') || errorMessage.includes('NotAllowed')) {
              errorMessage = 'Microphone permission required. Please allow access and try again.';
            } else if (errorMessage.includes('NotFound') || errorMessage.includes('No audio')) {
              errorMessage = 'No microphone found. Please check your audio device.';
            } else if (errorMessage.includes('Network') || errorMessage.includes('timeout')) {
              errorMessage = 'Network connection issue. Please check your internet and try again.';
              canRetry = true;
            } else if (errorMessage.includes('Meeting ended')) {
              errorMessage = 'Voice session ended unexpectedly.';
              canRetry = true;
            } else {
              canRetry = true;
            }

            updateGlobalState({
              error: errorMessage,
              isConnected: false,
              isConnecting: false,
              canRetry
            });
          });

          // Additional error handling is covered by existing event listeners

          globalVapiInstance = vapiInstance;
          isInitializing = false;
          debugLog('VAPI initialization completed successfully');
          return vapiInstance;
        } catch (err) {
          isInitializing = false;
          globalVapiPromise = null;
          debugLog('VAPI initialization failed', err);
          throw err;
        }
      })();

      try {
        await globalVapiPromise;
      } catch (err) {
        debugLog('Failed to initialize VAPI', err);
        updateGlobalState({
          error: err instanceof Error ? err.message : 'Failed to initialize voice system',
          isConnecting: false
        });
      }
    };

    initVapi();

    return () => {
      globalState.listeners.delete(rerender);
    };
  }, []);

  const startCall = async () => {
    if (!globalVapiInstance) {
      debugLog('Cannot start call: VAPI not initialized');
      updateGlobalState({
        error: 'Voice system not ready. Please wait and try again.',
        isConnecting: false
      });
      return;
    }

    if (globalState.isConnecting || globalState.isConnected) {
      debugLog('Cannot start call: already connecting or connected');
      return;
    }

    try {
      debugLog('Starting call...');
      updateGlobalState({
        isConnecting: true,
        transcript: [],
        error: null
      });

      // Check microphone permissions first
      try {
        await navigator.mediaDevices.getUserMedia({ audio: true });
        debugLog('Microphone permission granted');
      } catch (permError) {
        debugLog('Microphone permission denied', permError);
        throw new Error('Microphone access is required for voice calls');
      }
      
      const env = getEnv();
      const assistantId = env.VAPI_ASSISTANT_ID;
      debugLog('Starting call with assistant', assistantId);
      
      await globalVapiInstance.start(assistantId);
      debugLog('Call start request sent');
    } catch (err) {
      debugLog('Failed to start call', err);
      let errorMessage = err instanceof Error ? err.message : 'Failed to start call';
      
      // Handle specific startup errors
      if (errorMessage.includes('Permission')) {
        errorMessage = 'Microphone permission required. Please allow access and try again.';
      } else if (errorMessage.includes('NotFound')) {
        errorMessage = 'No microphone found. Please check your audio device.';
      }
      
      updateGlobalState({
        error: errorMessage,
        isConnecting: false
      });
    }
  };

  const endCall = () => {
    if (globalVapiInstance && (globalState.isConnected || globalState.isConnecting)) {
      try {
        debugLog('Ending call...');
        globalVapiInstance.stop();
        updateGlobalState({ isConnecting: false });
      } catch (err) {
        debugLog('Error ending call', err);
        // Ignore stop errors but still update state
        updateGlobalState({ 
          isConnected: false, 
          isConnecting: false,
          isSpeaking: false 
        });
      }
    }
  };

  const retryCall = async () => {
    // Clear error state and retry
    updateGlobalState({ error: null });
    await startCall();
  };

  const cleanup = () => {
    if (globalVapiInstance) {
      try {
        globalVapiInstance.removeAllListeners();
        globalVapiInstance.stop();
      } catch (err) {
        debugLog('Error during cleanup', err);
      }
      globalVapiInstance = null;
      globalVapiPromise = null;
      isInitializing = false;
    }
  };

  return {
    startCall,
    endCall,
    retryCall,
    cleanup,
    isConnected: globalState.isConnected,
    isConnecting: globalState.isConnecting,
    isSpeaking: globalState.isSpeaking,
    transcript: globalState.transcript,
    error: globalState.error,
    canRetry: globalState.canRetry || false
  };
}


