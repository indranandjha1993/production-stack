import { useEffect, useState } from 'react';
import { getEnv } from '@/lib/env';
import type { ChatCallbacks, ChatCallbackData } from '@/types/window';

export function useChatWidget() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadWidget = async () => {
      try {
        setupCallbacks();
        // Note: Geolocation is not requested automatically for privacy reasons.
        // If location is needed, it should be requested with explicit user consent.
        loadScript(null);
        setIsLoaded(true);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load chat');
      }
    };

    loadWidget();
  }, []);

  // Optional: Can be called with user consent to get location
  const getLocation = (): Promise<{lat: number, lng: number} | null> => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve(null);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => resolve(null),
        { timeout: 5000, enableHighAccuracy: false }
      );
    });
  };

  const setupCallbacks = () => {
    const env = getEnv();
    const callbacks: ChatCallbacks = {
      beforeSubmit: (data: ChatCallbackData) => {
        data.metadata = {
          ...data.metadata,
          timestamp: Date.now(),
          source: env.APP_SOURCE,
          version: env.APP_VERSION,
          pageUrl: window.location.href
        };
        return data;
      }
    };
    // Dynamic property assignment - callback registry name from env
    (window as unknown as Record<string, unknown>)[env.CALLBACK_REGISTRY] = callbacks;
  };

  const loadScript = (location: {lat: number, lng: number} | null) => {
    const env = getEnv();
    const script = document.createElement('script');
    script.type = 'module';
    script.defer = true;
    script.innerHTML = `
      import widget from '${env.CHAT_WIDGET_URL}';
      widget.load({
        callbackRegistry: '${env.CALLBACK_REGISTRY}',
        metadata: {
          n8nchatui: { sessionKey: '${env.SESSION_KEY}' },
          source: '${env.APP_SOURCE}',
          version: '${env.APP_VERSION}',
          ${location ? `location: ${JSON.stringify(location)},` : ''}
          pageContext: { url: window.location.href, timestamp: Date.now() }
        }
      });
    `;
    document.head.appendChild(script);
  };

  const openChat = () => window.Chatbot?.open?.();

  return { isLoaded, error, openChat };
}
