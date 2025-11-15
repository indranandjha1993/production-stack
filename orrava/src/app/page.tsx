'use client';

import { useEffect, useState } from 'react';

export default function Home() {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const loadChatWidget = async () => {
      try {
        const getLocation = (): Promise<{lat: number, lng: number} | null> => {
          return new Promise((resolve) => {
            if (!navigator.geolocation) {
              resolve(null);
              return;
            }
            
            navigator.geolocation.getCurrentPosition(
              (position) => {
                resolve({
                  lat: position.coords.latitude,
                  lng: position.coords.longitude
                });
              },
              () => resolve(null),
              { timeout: 5000, enableHighAccuracy: false }
            );
          });
        };

        const location = await getLocation();

        (window as any).orravaChatCallbacks = {
          onWidgetOpen: function(data: any) {
            console.log("🚀 Chat opened:", data);
          },
          beforeSubmit: function(data: any) {
            data.metadata.timestamp = Date.now();
            data.metadata.source = 'orrava-universe';
            data.metadata.version = '3.0';
            data.metadata.pageUrl = window.location.href;
            if (location) {
              data.metadata.location = {
                lat: location.lat,
                lng: location.lng,
                enabled: true
              };
            }
            return data;
          },
          onResponseReceived: function(data: any) {
            console.log("📥 Response received:", data);
          },
          onError: function(data: any) {
            console.error("❌ Chat error:", data);
          },
          onChatClear: function(data: any) {
            console.log("🧹 Chat cleared:", data);
          },
          onWidgetClose: function(data: any) {
            console.log("👋 Chat closed:", data);
          }
        };

        const script = document.createElement('script');
        script.type = 'module';
        script.defer = true;
        script.innerHTML = `
          import n8nChatUiWidget from 'https://proxy.n8nchatui.com/api/embed/KHyh9q';
          
          n8nChatUiWidget.load({
            callbackRegistry: 'orravaChatCallbacks',
            metadata: {
              n8nchatui: {
                sessionKey: 'orrava-universe-chat'
              },
              source: 'orrava-universe',
              version: '3.0',
              features: ['voice', 'files', 'streaming', 'location'],
              ${location ? `location: { lat: ${location.lat}, lng: ${location.lng}, enabled: true },` : ''}
              pageContext: {
                url: window.location.href,
                title: document.title,
                timestamp: Date.now()
              }
            }
          });
        `;
        
        document.head.appendChild(script);
        setIsLoaded(true);

      } catch (error) {
        console.error('Error loading chat widget:', error);
      }
    };

    loadChatWidget();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-gray-50 relative">
      {/* Subtle background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-20 w-72 h-72 bg-blue-100 rounded-full mix-blend-multiply filter blur-xl opacity-40 animate-pulse-slow"></div>
        <div className="absolute top-40 right-32 w-80 h-80 bg-purple-100 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse-slow animation-delay-2000"></div>
        <div className="absolute bottom-32 left-40 w-64 h-64 bg-pink-100 rounded-full mix-blend-multiply filter blur-xl opacity-35 animate-pulse-slow animation-delay-1000"></div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 min-h-screen">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row min-h-screen">
            
            {/* Left Panel - Hero Section */}
            <div className="flex-1 flex items-center justify-center py-16 lg:py-24">
              <div className="text-center max-w-2xl space-y-12">
                
                {/* Logo */}
                <div className="space-y-6">
                  <h1 className="text-5xl lg:text-7xl font-light text-gray-900 tracking-tight animate-fade-in-up">
                    Orrava
                  </h1>
                  <div className="w-16 h-0.5 bg-gradient-to-r from-blue-400 to-purple-400 mx-auto rounded-full"></div>
                </div>

                {/* Subtitle */}
                <div className="space-y-6 animate-fade-in-up animation-delay-500">
                  <p className="text-xl lg:text-2xl text-gray-600 font-light leading-relaxed">
                    AI Agents Across the Universe
                  </p>
                  <p className="text-base lg:text-lg text-gray-500 leading-relaxed max-w-lg mx-auto">
                    Experience next-generation conversational AI with voice, vision, and infinite possibilities
                  </p>
                </div>

                {/* Features */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 animate-fade-in-up animation-delay-1000">
                  <div className="group text-center space-y-3 p-4 rounded-2xl hover:bg-white/50 transition-all duration-300">
                    <div className="w-8 h-8 mx-auto bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z"/>
                      </svg>
                    </div>
                    <div className="text-sm font-medium text-gray-700">Voice AI</div>
                    <div className="text-xs text-gray-500">Natural speech</div>
                  </div>
                  
                  <div className="group text-center space-y-3 p-4 rounded-2xl hover:bg-white/50 transition-all duration-300">
                    <div className="w-8 h-8 mx-auto bg-gradient-to-br from-cyan-500 to-blue-500 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
                      </svg>
                    </div>
                    <div className="text-sm font-medium text-gray-700">Vision AI</div>
                    <div className="text-xs text-gray-500">Image analysis</div>
                  </div>
                  
                  <div className="group text-center space-y-3 p-4 rounded-2xl hover:bg-white/50 transition-all duration-300">
                    <div className="w-8 h-8 mx-auto bg-gradient-to-br from-pink-500 to-rose-500 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M13 2.05v3.03c3.39.49 6 3.39 6 6.92 0 .9-.18 1.75-.48 2.54l2.6 1.53c.56-1.24.88-2.62.88-4.07 0-5.18-3.95-9.45-9-9.95zM12 19c-3.87 0-7-3.13-7-7 0-3.53 2.61-6.43 6-6.92V2.05c-5.06.5-9 4.76-9 9.95 0 5.52 4.47 10 9.99 10 3.31 0 6.24-1.61 8.06-4.09l-2.6-1.53C16.17 17.98 14.21 19 12 19z"/>
                      </svg>
                    </div>
                    <div className="text-sm font-medium text-gray-700">Real-time</div>
                    <div className="text-xs text-gray-500">Instant responses</div>
                  </div>
                  
                  <div className="group text-center space-y-3 p-4 rounded-2xl hover:bg-white/50 transition-all duration-300">
                    <div className="w-8 h-8 mx-auto bg-gradient-to-br from-indigo-500 to-purple-500 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                      </svg>
                    </div>
                    <div className="text-sm font-medium text-gray-700">Global</div>
                    <div className="text-xs text-gray-500">Location aware</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Panel - Agent Interfaces */}
            <div className="flex-1 flex items-center justify-center py-16 lg:py-24">
              <div className="w-full max-w-lg space-y-12">
                
                {/* Header */}
                <div className="text-center space-y-4 animate-fade-in-up animation-delay-1500">
                  <h2 className="text-2xl lg:text-3xl font-light text-gray-900">
                    Agent Interfaces
                  </h2>
                  <p className="text-gray-500 text-sm">
                    Available communication channels
                  </p>
                </div>

                {/* Interface Bubbles */}
                <div className="space-y-6 animate-fade-in-up animation-delay-2000">
                  
                  {/* Row 1 */}
                  <div className="flex justify-center space-x-4">
                    <button
                      onClick={() => (window as any).Chatbot?.open?.()}
                      className="bg-white/60 backdrop-blur-sm border border-gray-200/50 rounded-full px-6 py-3 hover:bg-white/80 hover:scale-105 transition-all duration-300 cursor-pointer"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-5 h-5 bg-gradient-to-br from-blue-500 to-purple-500 rounded-md flex items-center justify-center">
                          <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z"/>
                          </svg>
                        </div>
                        <span className="text-sm font-medium text-gray-700">Web Chat</span>
                      </div>
                    </button>

                    <div className="bg-white/60 backdrop-blur-sm border border-gray-200/50 rounded-full px-6 py-3 hover:bg-white/80 hover:scale-105 transition-all duration-300">
                      <div className="flex items-center space-x-3">
                        <div className="w-5 h-5 bg-gradient-to-br from-green-500 to-emerald-500 rounded-md flex items-center justify-center">
                          <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.893 3.488"/>
                          </svg>
                        </div>
                        <span className="text-sm font-medium text-gray-700">WhatsApp</span>
                      </div>
                    </div>
                  </div>

                  {/* Row 2 */}
                  <div className="flex justify-center space-x-4">
                    <a
                      href="https://t.me/orrava_bot"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-white/60 backdrop-blur-sm border border-gray-200/50 rounded-full px-6 py-3 hover:bg-white/80 hover:scale-105 transition-all duration-300 cursor-pointer"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-5 h-5 bg-gradient-to-br from-blue-400 to-cyan-500 rounded-md flex items-center justify-center">
                          <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.820 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
                          </svg>
                        </div>
                        <span className="text-sm font-medium text-gray-700">Telegram</span>
                      </div>
                    </a>

                    <div className="bg-white/60 backdrop-blur-sm border border-gray-200/50 rounded-full px-6 py-3 hover:bg-white/80 hover:scale-105 transition-all duration-300">
                      <div className="flex items-center space-x-3">
                        <div className="w-5 h-5 bg-gradient-to-br from-orange-500 to-red-500 rounded-md flex items-center justify-center">
                          <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/>
                          </svg>
                        </div>
                        <span className="text-sm font-medium text-gray-700">Phone</span>
                      </div>
                    </div>
                  </div>

                  {/* Row 3 */}
                  <div className="flex justify-center space-x-4">
                    <div className="bg-white/60 backdrop-blur-sm border border-gray-200/50 rounded-full px-6 py-3 hover:bg-white/80 hover:scale-105 transition-all duration-300">
                      <div className="flex items-center space-x-3">
                        <div className="w-5 h-5 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-md flex items-center justify-center">
                          <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
                          </svg>
                        </div>
                        <span className="text-sm font-medium text-gray-700">Email</span>
                      </div>
                    </div>
                    
                    <div className="bg-white/60 backdrop-blur-sm border border-gray-200/50 rounded-full px-6 py-3 hover:bg-white/80 hover:scale-105 transition-all duration-300">
                      <div className="flex items-center space-x-3">
                        <div className="w-5 h-5 bg-gradient-to-br from-yellow-500 to-amber-500 rounded-md flex items-center justify-center">
                          <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M9.4 16.6L4.8 12l4.6-4.6L8 6l-6 6 6 6 1.4-1.4zm5.2 0L19.2 12l-4.6-4.6L16 6l6 6-6 6-1.4-1.4z"/>
                          </svg>
                        </div>
                        <span className="text-sm font-medium text-gray-700">API</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Primary CTA */}
                <div className="text-center animate-fade-in-up animation-delay-2500">
                  <button 
                    onClick={() => (window as any).Chatbot?.open?.()}
                    className="inline-flex items-center space-x-3 px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-500 text-white font-medium rounded-2xl hover:from-blue-600 hover:to-purple-600 hover:shadow-lg transform hover:scale-105 transition-all duration-300"
                  >
                    <span>Launch Chat</span>
                    <span className="text-lg">✨</span>
                  </button>
                </div>

                {/* Status */}
                <div className="flex justify-center space-x-8 text-xs text-gray-400 animate-fade-in-up animation-delay-2500">
                  <div className="flex items-center space-x-2">
                    <div className="w-1.5 h-1.5 bg-green-400 rounded-full"></div>
                    <span>Online</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-1.5 h-1.5 bg-blue-400 rounded-full"></div>
                    <span>24/7</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-1.5 h-1.5 bg-purple-400 rounded-full"></div>
                    <span>Global</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
