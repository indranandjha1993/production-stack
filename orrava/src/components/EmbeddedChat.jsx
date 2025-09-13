import { useEffect, useRef } from 'react'

const EmbeddedChat = () => {
  const containerRef = useRef(null)
  const scriptsRef = useRef([])

  useEffect(() => {
    if (!containerRef.current) return

    // Clean up previous scripts
    scriptsRef.current.forEach(script => {
      if (script.parentNode) {
        script.parentNode.removeChild(script)
      }
    })
    scriptsRef.current = []

    // Load n8n chat CSS
    const link = document.createElement('link')
    link.href = 'https://cdn.jsdelivr.net/npm/@n8n/chat/dist/style.css'
    link.rel = 'stylesheet'
    document.head.appendChild(link)

    // Create professional chat styles
    const style = document.createElement('style')
    style.innerHTML = `
      /* Professional chat container */
      div[id="embedded-chat-container"] {
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif !important;
        background: #f9fafb !important;
        position: relative !important;
        overflow: hidden !important;
      }

      div[id="embedded-chat-container"] * {
        font-family: inherit !important;
      }

      /* Main chat container */
      div[id="embedded-chat-container"] .n8n-chat {
        background: transparent !important;
        border: none !important;
        height: 100% !important;
      }

      /* Messages container */
      div[id="embedded-chat-container"] .n8n-chat-messages {
        background: transparent !important;
        border: none !important;
        margin: 0 !important;
        padding: 20px !important;
        height: calc(100% - 80px) !important;
        overflow-y: auto !important;
        overflow-x: hidden !important;
        scroll-behavior: smooth !important;
      }

      /* User messages */
      div[id="embedded-chat-container"] .n8n-chat-message.user,
      div[id="embedded-chat-container"] .n8n-chat-message[data-type="user"] {
        background: #2563eb !important;
        color: #ffffff !important;
        border-radius: 18px 18px 4px 18px !important;
        padding: 12px 16px !important;
        margin: 8px 16px 8px auto !important;
        max-width: 70% !important;
        box-shadow: 0 1px 2px rgba(37, 99, 235, 0.1) !important;
        font-size: 14px !important;
        line-height: 1.4 !important;
        font-weight: 400 !important;
      }

      div[id="embedded-chat-container"] .n8n-chat-message.user *,
      div[id="embedded-chat-container"] .n8n-chat-message[data-type="user"] * {
        color: #ffffff !important;
        font-size: 14px !important;
        line-height: 1.4 !important;
      }

      /* Bot messages */
      div[id="embedded-chat-container"] .n8n-chat-message.bot,
      div[id="embedded-chat-container"] .n8n-chat-message[data-type="bot"],
      div[id="embedded-chat-container"] .n8n-chat-message:not(.user):not([data-type="user"]) {
        background: #ffffff !important;
        color: #374151 !important;
        border-radius: 18px 18px 18px 4px !important;
        padding: 12px 16px !important;
        margin: 8px auto 8px 16px !important;
        max-width: 70% !important;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1) !important;
        border: 1px solid #e5e7eb !important;
        font-size: 14px !important;
        line-height: 1.5 !important;
        font-weight: 400 !important;
      }

      div[id="embedded-chat-container"] .n8n-chat-message.bot *,
      div[id="embedded-chat-container"] .n8n-chat-message[data-type="bot"] *,
      div[id="embedded-chat-container"] .n8n-chat-message:not(.user):not([data-type="user"]) * {
        color: #374151 !important;
        font-size: 14px !important;
        line-height: 1.5 !important;
      }

      /* Input container */
      div[id="embedded-chat-container"] .n8n-chat-input-container {
        background: #ffffff !important;
        border: 1px solid #d1d5db !important;
        border-radius: 12px !important;
        margin: 16px !important;
        padding: 4px !important;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05) !important;
        position: absolute !important;
        bottom: 0 !important;
        left: 0 !important;
        right: 0 !important;
      }

      /* Input field */
      div[id="embedded-chat-container"] .n8n-chat-input {
        background: transparent !important;
        border: none !important;
        color: #374151 !important;
        font-size: 14px !important;
        padding: 12px 16px !important;
        outline: none !important;
        resize: none !important;
        width: calc(100% - 50px) !important;
        line-height: 1.4 !important;
      }

      div[id="embedded-chat-container"] .n8n-chat-input::placeholder {
        color: #9ca3af !important;
      }

      /* Send button */
      div[id="embedded-chat-container"] .n8n-chat-send-button {
        background: #2563eb !important;
        color: #ffffff !important;
        border: none !important;
        border-radius: 8px !important;
        padding: 8px 12px !important;
        margin: 6px !important;
        font-weight: 500 !important;
        cursor: pointer !important;
        transition: background-color 0.2s !important;
        position: absolute !important;
        right: 6px !important;
        top: 50% !important;
        transform: translateY(-50%) !important;
      }

      div[id="embedded-chat-container"] .n8n-chat-send-button:hover {
        background: #1d4ed8 !important;
      }

      /* Typing indicator */
      div[id="embedded-chat-container"] .n8n-chat-typing {
        color: #6b7280 !important;
        font-style: italic !important;
        margin: 8px 16px !important;
        font-size: 13px !important;
      }

      /* Scrollbar */
      div[id="embedded-chat-container"] .n8n-chat-messages::-webkit-scrollbar {
        width: 4px;
      }

      div[id="embedded-chat-container"] .n8n-chat-messages::-webkit-scrollbar-track {
        background: transparent;
      }

      div[id="embedded-chat-container"] .n8n-chat-messages::-webkit-scrollbar-thumb {
        background: #d1d5db;
        border-radius: 2px;
      }

      div[id="embedded-chat-container"] .n8n-chat-messages::-webkit-scrollbar-thumb:hover {
        background: #9ca3af;
      }

      /* Mobile responsive */
      @media (max-width: 768px) {
        div[id="embedded-chat-container"] .n8n-chat-message {
          max-width: 80% !important;
          font-size: 13px !important;
        }
        
        div[id="embedded-chat-container"] .n8n-chat-input {
          font-size: 13px !important;
        }
      }
    `
    document.head.appendChild(style)

    // Initialize n8n chat
    const script = document.createElement('script')
    script.type = 'module'
    script.innerHTML = `
      import { createChat } from 'https://cdn.jsdelivr.net/npm/@n8n/chat/dist/chat.bundle.es.js';
      
      createChat({
        webhookUrl: 'https://n8n.orrava.in/webhook/0d9e1c2b-c7ed-4561-b479-165a6496d63f',
        target: '#embedded-chat-container',
        mode: 'fullscreen',
        chatInputKey: 'chatInput',
        chatSessionKey: 'sessionId',
        loadPreviousSession: true,
        enableStreaming: true,
        showWelcomeScreen: false,
        initialMessages: [
          'Hello! I\\'m your AI assistant.',
          'How can I help you today?'
        ],
        i18n: {
          en: {
            title: 'AI Assistant',
            subtitle: 'Here to help',
            inputPlaceholder: 'Type your message...',
          },
        },
      });

      // Perfect scroll handling - only within chat
      setTimeout(() => {
        const chatContainer = document.querySelector('#embedded-chat-container');
        const messagesContainer = document.querySelector('#embedded-chat-container .n8n-chat-messages');
        
        if (chatContainer && messagesContainer) {
          // Completely isolate chat scrolling from window
          chatContainer.addEventListener('wheel', (e) => {
            e.stopPropagation();
            e.stopImmediatePropagation();
          }, { passive: false, capture: true });

          chatContainer.addEventListener('scroll', (e) => {
            e.stopPropagation();
            e.stopImmediatePropagation();
          }, { passive: false, capture: true });

          // Prevent any touch events from affecting window
          chatContainer.addEventListener('touchstart', (e) => {
            e.stopPropagation();
          }, { passive: true, capture: true });

          chatContainer.addEventListener('touchmove', (e) => {
            e.stopPropagation();
          }, { passive: true, capture: true });

          // Auto-scroll only the messages container
          const observer = new MutationObserver(() => {
            // Use requestAnimationFrame for smooth scrolling
            requestAnimationFrame(() => {
              messagesContainer.scrollTo({
                top: messagesContainer.scrollHeight,
                behavior: 'smooth'
              });
            });
          });

          observer.observe(messagesContainer, {
            childList: true,
            subtree: true
          });

          // Prevent any programmatic scrolling of window
          const originalScrollTo = window.scrollTo;
          const originalScrollBy = window.scrollBy;
          
          window.scrollTo = function(...args) {
            // Only allow window scroll if not triggered by chat
            if (!document.querySelector('#embedded-chat-container:hover')) {
              originalScrollTo.apply(this, args);
            }
          };
          
          window.scrollBy = function(...args) {
            // Only allow window scroll if not triggered by chat
            if (!document.querySelector('#embedded-chat-container:hover')) {
              originalScrollBy.apply(this, args);
            }
          };

          // Store observer for cleanup
          chatContainer._observer = observer;
          chatContainer._originalScrollTo = originalScrollTo;
          chatContainer._originalScrollBy = originalScrollBy;
        }
      }, 1000);
    `
    document.head.appendChild(script)

    // Track scripts for cleanup
    scriptsRef.current = [link, style, script]

    // Cleanup function
    return () => {
      scriptsRef.current.forEach(element => {
        if (element.parentNode) {
          element.parentNode.removeChild(element)
        }
      })
      
      const chatContainer = document.querySelector('#embedded-chat-container');
      if (chatContainer) {
        if (chatContainer._observer) {
          chatContainer._observer.disconnect();
        }
        // Restore original scroll functions
        if (chatContainer._originalScrollTo) {
          window.scrollTo = chatContainer._originalScrollTo;
        }
        if (chatContainer._originalScrollBy) {
          window.scrollBy = chatContainer._originalScrollBy;
        }
      }
    }
  }, [])

  return (
    <div 
      id="embedded-chat-container" 
      ref={containerRef}
      className="w-full h-full"
    />
  )
}

export default EmbeddedChat
