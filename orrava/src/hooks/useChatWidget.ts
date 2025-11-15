import { useEffect, useState } from 'react';

export function useChatWidget() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadWidget = async () => {
      try {
        const location = await getLocation();
        setupCallbacks();
        loadScript(location);
        setIsLoaded(true);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load chat');
      }
    };

    loadWidget();
  }, []);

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
    (window as any)[process.env.NEXT_PUBLIC_CALLBACK_REGISTRY!] = {
      beforeSubmit: (data: any) => {
        data.metadata = {
          ...data.metadata,
          timestamp: Date.now(),
          source: process.env.NEXT_PUBLIC_APP_SOURCE,
          version: process.env.NEXT_PUBLIC_APP_VERSION,
          pageUrl: window.location.href
        };
        return data;
      }
    };
  };

  const loadScript = (location: {lat: number, lng: number} | null) => {
    const script = document.createElement('script');
    script.type = 'module';
    script.defer = true;
    script.innerHTML = `
      import widget from '${process.env.NEXT_PUBLIC_CHAT_WIDGET_URL}';
      widget.load({
        callbackRegistry: '${process.env.NEXT_PUBLIC_CALLBACK_REGISTRY}',
        metadata: {
          n8nchatui: { sessionKey: '${process.env.NEXT_PUBLIC_SESSION_KEY}' },
          source: '${process.env.NEXT_PUBLIC_APP_SOURCE}',
          version: '${process.env.NEXT_PUBLIC_APP_VERSION}',
          ${location ? `location: ${JSON.stringify(location)},` : ''}
          pageContext: { url: window.location.href, timestamp: Date.now() }
        }
      });
    `;
    document.head.appendChild(script);
  };

  const openChat = () => (window as any).Chatbot?.open?.();

  return { isLoaded, error, openChat };
}
