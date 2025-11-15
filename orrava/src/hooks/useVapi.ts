import { useState, useEffect, useRef } from 'react';

// Global state management for VAPI
let globalVapiInstance: any = null;
let globalVapiPromise: Promise<any> | null = null;
let isInitializing = false;

// Global state that all components can subscribe to
const globalState = {
  isConnected: false,
  isConnecting: false,
  isSpeaking: false,
  transcript: [] as Array<{role: string, text: string}>,
  error: null as string | null,
  listeners: new Set<() => void>()
};

const updateGlobalState = (updates: Partial<typeof globalState>) => {
  Object.assign(globalState, updates);
  globalState.listeners.forEach(listener => listener());
};

export function useVapi() {
  const [, forceUpdate] = useState({});
  const rerender = () => forceUpdate({});

  useEffect(() => {
    // Subscribe to global state changes
    globalState.listeners.add(rerender);
    
    const initVapi = async () => {
      // Early return if already initialized
      if (globalVapiInstance) return;
      
      // Wait for existing initialization promise
      if (globalVapiPromise) {
        await globalVapiPromise;
        return;
      }

      // Create the promise immediately to prevent race conditions
      // This ensures only one import happens even with concurrent calls
      globalVapiPromise = (async () => {
        // Double-check after promise creation
        if (globalVapiInstance) return globalVapiInstance;
        
        if (isInitializing) {
          // Wait for the other initialization to complete
          await new Promise(resolve => setTimeout(resolve, 50));
          if (globalVapiInstance) return globalVapiInstance;
        }

        isInitializing = true;

        try {
          const { default: Vapi } = await import('@vapi-ai/web');
          const vapiInstance = new Vapi(process.env.NEXT_PUBLIC_VAPI_API_KEY!);
          
          vapiInstance.on('call-start', () => {
            updateGlobalState({
              isConnected: true,
              isConnecting: false,
              error: null
            });
          });

          vapiInstance.on('call-end', () => {
            updateGlobalState({
              isConnected: false,
              isConnecting: false,
              isSpeaking: false
            });
          });

          vapiInstance.on('speech-start', () => {
            updateGlobalState({ isSpeaking: true });
          });

          vapiInstance.on('speech-end', () => {
            updateGlobalState({ isSpeaking: false });
          });

          vapiInstance.on('message', (message: any) => {
            if (message.type === 'transcript') {
              updateGlobalState({
                transcript: [...globalState.transcript, {
                  role: message.role,
                  text: message.transcript
                }]
              });
            }
          });

          vapiInstance.on('error', (error: any) => {
            updateGlobalState({
              error: error.message || 'Voice call failed',
              isConnected: false,
              isConnecting: false
            });
          });

          globalVapiInstance = vapiInstance;
          isInitializing = false;
          return vapiInstance;
        } catch (err) {
          isInitializing = false;
          globalVapiPromise = null;
          throw err;
        }
      })();

      try {
        await globalVapiPromise;
      } catch (err) {
        updateGlobalState({
          error: 'Failed to initialize voice system',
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
    if (!globalVapiInstance || globalState.isConnecting || globalState.isConnected) return;

    try {
      updateGlobalState({
        isConnecting: true,
        transcript: [],
        error: null
      });
      
      await globalVapiInstance.start(process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID);
    } catch (err: any) {
      updateGlobalState({
        error: err.message || 'Failed to start call',
        isConnecting: false
      });
    }
  };

  const endCall = () => {
    if (globalVapiInstance && (globalState.isConnected || globalState.isConnecting)) {
      try {
        globalVapiInstance.stop();
        updateGlobalState({ isConnecting: false });
      } catch (err) {
        // Ignore stop errors
      }
    }
  };

  return {
    startCall,
    endCall,
    isConnected: globalState.isConnected,
    isConnecting: globalState.isConnecting,
    isSpeaking: globalState.isSpeaking,
    transcript: globalState.transcript,
    error: globalState.error
  };
}


