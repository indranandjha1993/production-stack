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
  isMuted: false,
  volumeLevel: 0,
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
          // Track call start progress
          vapiInstance.on('call-start-progress', (progress: unknown) => {
            debugLog('Call start progress', progress);
          });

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
            
            // Handle status updates
            if (message.type === 'status-update') {
              const status = (message as { status?: string; endedReason?: string }).status;
              const endedReason = (message as { status?: string; endedReason?: string }).endedReason;
              
              if (status === 'ended' && endedReason === 'silence-timed-out') {
                debugLog('Call ended due to silence timeout');
                updateGlobalState({
                  error: 'Call ended due to inactivity. Please start a new call.',
                  canRetry: true
                });
              }
            }
            
            if (message.type === 'transcript' && message.role && message.transcript) {
              updateGlobalState({
                transcript: [...globalState.transcript, {
                  role: message.role,
                  text: message.transcript
                }]
              });
            }
          });

          vapiInstance.on('volume-level', (level: unknown) => {
            // Volume level is a number between 0 and 1
            if (typeof level === 'number') {
              updateGlobalState({ volumeLevel: level });
            }
          });

          // Enhanced error handling with retry logic
          vapiInstance.on('error', (error: VapiError) => {
            debugLog('VAPI Error occurred', error);
            
            let errorMessage = 'Voice call failed';
            let canRetry = false;
            
            // Extract error message from various formats
            if (error.message) {
              errorMessage = error.message;
            } else if (typeof error === 'string') {
              errorMessage = error;
            } else if (error.error && typeof error.error === 'string') {
              errorMessage = error.error;
            }
            
            // Categorize errors and determine retry capability
            if (errorMessage.includes('Permission denied') || errorMessage.includes('NotAllowed')) {
              errorMessage = 'Microphone permission required. Please allow access and try again.';
            } else if (errorMessage.includes('NotFound') || errorMessage.includes('No audio')) {
              errorMessage = 'No microphone found. Please check your audio device.';
            } else if (errorMessage.includes('Network') || errorMessage.includes('timeout')) {
              errorMessage = 'Network connection issue. Please check your internet and try again.';
              canRetry = true;
            } else if (errorMessage.includes('Meeting ended') || errorMessage.includes('ejection') || errorMessage.includes('ejected')) {
              // Check if it's a silence timeout (already handled in status-update)
              if (!globalState.error) {
                errorMessage = 'Voice session ended. This may be due to inactivity timeout or network issues.';
                canRetry = true;
              } else {
                // Don't override the more specific error message
                return;
              }
            } else if (errorMessage.includes('Daily') || errorMessage.includes('WebRTC')) {
              errorMessage = 'Connection error. Please check your internet and try again.';
              canRetry = true;
            } else if (errorMessage.includes('Assistant not found') || errorMessage.includes('Invalid assistant')) {
              errorMessage = 'Voice assistant configuration error. Please contact support.';
              canRetry = false;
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

          // Handle call start failures
          vapiInstance.on('call-start-failed', (error: unknown) => {
            debugLog('Call start failed', error);
            const errorMsg = typeof error === 'string' ? error : 'Failed to start voice call';
            updateGlobalState({
              error: errorMsg,
              isConnected: false,
              isConnecting: false,
              canRetry: true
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
    debugLog('Retrying call...');
    // Clear error state and ensure clean state
    updateGlobalState({ 
      error: null,
      isConnected: false,
      isConnecting: false,
      isSpeaking: false
    });
    
    // Small delay before retry to allow cleanup
    await new Promise(resolve => setTimeout(resolve, 500));
    await startCall();
  };

  const toggleMute = () => {
    if (globalVapiInstance && globalState.isConnected) {
      try {
        const currentMuteState = globalVapiInstance.isMuted();
        globalVapiInstance.setMuted(!currentMuteState);
        updateGlobalState({ isMuted: !currentMuteState });
        debugLog(`Mute toggled: ${!currentMuteState}`);
      } catch (err) {
        debugLog('Error toggling mute', err);
      }
    }
  };

  const sendMessage = (message: object) => {
    if (globalVapiInstance && globalState.isConnected) {
      try {
        globalVapiInstance.send(message);
        debugLog('Message sent', message);
      } catch (err) {
        debugLog('Error sending message', err);
      }
    }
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
    toggleMute,
    sendMessage,
    cleanup,
    isConnected: globalState.isConnected,
    isConnecting: globalState.isConnecting,
    isSpeaking: globalState.isSpeaking,
    isMuted: globalState.isMuted,
    volumeLevel: globalState.volumeLevel,
    transcript: globalState.transcript,
    error: globalState.error,
    canRetry: globalState.canRetry || false
  };
}


