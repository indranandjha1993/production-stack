import { useEffect, useRef } from 'react'

const EmbeddedChat = () => {
  const containerRef = useRef(null)

  useEffect(() => {
    if (!containerRef.current) return

    // Load n8n chat CSS
    const link = document.createElement('link')
    link.href = 'https://cdn.jsdelivr.net/npm/@n8n/chat/dist/style.css'
    link.rel = 'stylesheet'
    document.head.appendChild(link)

    // Enhanced compact and beautiful design
    const style = document.createElement('style')
    style.innerHTML = `
      :root {
        --chat-primary: #3b82f6;
        --chat-primary-dark: #2563eb;
        --chat-bg: #fafbfc;
        --chat-surface: #ffffff;
        --chat-border: #e5e7eb;
        --chat-text: #111827;
        --chat-text-light: #6b7280;
        --chat-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
        --chat-shadow-lg: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
      }
      
      #n8n-chat-container {
        width: 100% !important;
        height: 100% !important;
        position: relative !important;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Inter', Roboto, sans-serif !important;
        background: var(--chat-bg) !important;
      }
      
      #n8n-chat-container .n8n-chat {
        background: transparent !important;
        border: none !important;
        height: 100% !important;
        display: flex !important;
        flex-direction: column !important;
      }
      
      /* Messages container - more compact */
      #n8n-chat-container .n8n-chat-messages {
        flex: 1 !important;
        padding: 0.75rem !important;
        background: transparent !important;
        overflow-y: auto !important;
        display: flex !important;
        flex-direction: column !important;
        gap: 0.5rem !important;
      }
      
      /* Message bubbles - sleeker design */
      #n8n-chat-container .n8n-chat-message {
        max-width: 80% !important;
        word-wrap: break-word !important;
        font-size: 0.875rem !important;
        line-height: 1.4 !important;
        animation: slideIn 0.3s ease-out !important;
      }
      
      @keyframes slideIn {
        from { opacity: 0; transform: translateY(10px); }
        to { opacity: 1; transform: translateY(0); }
      }
      
      /* User messages - modern blue gradient */
      #n8n-chat-container .n8n-chat-message.user,
      #n8n-chat-container .n8n-chat-message[data-type="user"] {
        background: linear-gradient(135deg, var(--chat-primary) 0%, var(--chat-primary-dark) 100%) !important;
        color: white !important;
        border-radius: 18px 18px 4px 18px !important;
        padding: 0.75rem 1rem !important;
        margin: 0.125rem 0 0.125rem auto !important;
        box-shadow: var(--chat-shadow) !important;
        border: none !important;
        font-weight: 500 !important;
      }
      
      /* Bot messages - clean white with subtle border */
      #n8n-chat-container .n8n-chat-message.bot,
      #n8n-chat-container .n8n-chat-message[data-type="bot"],
      #n8n-chat-container .n8n-chat-message:not(.user):not([data-type="user"]) {
        background: var(--chat-surface) !important;
        color: var(--chat-text) !important;
        border-radius: 18px 18px 18px 4px !important;
        padding: 0.75rem 1rem !important;
        margin: 0.125rem auto 0.125rem 0 !important;
        box-shadow: var(--chat-shadow) !important;
        border: 1px solid var(--chat-border) !important;
        position: relative !important;
      }
      
      /* Bot message accent */
      #n8n-chat-container .n8n-chat-message.bot::before,
      #n8n-chat-container .n8n-chat-message[data-type="bot"]::before,
      #n8n-chat-container .n8n-chat-message:not(.user):not([data-type="user"])::before {
        content: '' !important;
        position: absolute !important;
        left: 0 !important;
        top: 0 !important;
        bottom: 0 !important;
        width: 3px !important;
        background: linear-gradient(135deg, var(--chat-primary), var(--chat-primary-dark)) !important;
        border-radius: 18px 0 0 18px !important;
      }
      
      /* Input container - floating design */
      #n8n-chat-container .n8n-chat-input-container {
        background: var(--chat-surface) !important;
        border: 1px solid var(--chat-border) !important;
        border-radius: 24px !important;
        margin: 0.75rem !important;
        padding: 0.25rem !important;
        box-shadow: var(--chat-shadow-lg) !important;
        display: flex !important;
        align-items: center !important;
        gap: 0.5rem !important;
        transition: all 0.2s ease !important;
      }
      
      #n8n-chat-container .n8n-chat-input-container:focus-within {
        border-color: var(--chat-primary) !important;
        box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1), var(--chat-shadow-lg) !important;
      }
      
      /* Input field - clean and minimal */
      #n8n-chat-container .n8n-chat-input {
        flex: 1 !important;
        background: transparent !important;
        border: none !important;
        color: var(--chat-text) !important;
        font-size: 0.875rem !important;
        padding: 0.75rem 1rem !important;
        outline: none !important;
        resize: none !important;
        font-family: inherit !important;
        line-height: 1.4 !important;
        min-height: 20px !important;
        max-height: 100px !important;
      }
      
      #n8n-chat-container .n8n-chat-input::placeholder {
        color: var(--chat-text-light) !important;
        font-weight: 400 !important;
      }
      
      /* Send button - modern icon button */
      #n8n-chat-container .n8n-chat-send-button {
        background: var(--chat-primary) !important;
        color: white !important;
        border: none !important;
        border-radius: 20px !important;
        width: 40px !important;
        height: 40px !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        cursor: pointer !important;
        transition: all 0.2s ease !important;
        font-size: 0 !important;
        margin: 0 !important;
        padding: 0 !important;
        flex-shrink: 0 !important;
      }
      
      #n8n-chat-container .n8n-chat-send-button::before {
        content: '→' !important;
        font-size: 18px !important;
        font-weight: bold !important;
        display: block !important;
      }
      
      #n8n-chat-container .n8n-chat-send-button:hover {
        background: var(--chat-primary-dark) !important;
        transform: scale(1.05) !important;
        box-shadow: var(--chat-shadow-lg) !important;
      }
      
      #n8n-chat-container .n8n-chat-send-button:active {
        transform: scale(0.95) !important;
      }
      
      /* Typing indicator - subtle animation */
      #n8n-chat-container .n8n-chat-typing {
        background: var(--chat-surface) !important;
        border-radius: 18px 18px 18px 4px !important;
        padding: 0.75rem 1rem !important;
        margin: 0.125rem auto 0.125rem 0 !important;
        box-shadow: var(--chat-shadow) !important;
        border: 1px solid var(--chat-border) !important;
        color: var(--chat-text-light) !important;
        font-size: 0.875rem !important;
        font-style: italic !important;
        position: relative !important;
      }
      
      #n8n-chat-container .n8n-chat-typing::before {
        content: '' !important;
        position: absolute !important;
        left: 0 !important;
        top: 0 !important;
        bottom: 0 !important;
        width: 3px !important;
        background: var(--chat-text-light) !important;
        border-radius: 18px 0 0 18px !important;
        animation: pulse 1.5s ease-in-out infinite !important;
      }
      
      @keyframes pulse {
        0%, 100% { opacity: 0.4; }
        50% { opacity: 1; }
      }
      
      /* Custom scrollbar - minimal */
      #n8n-chat-container .n8n-chat-messages::-webkit-scrollbar {
        width: 3px !important;
      }
      
      #n8n-chat-container .n8n-chat-messages::-webkit-scrollbar-track {
        background: transparent !important;
      }
      
      #n8n-chat-container .n8n-chat-messages::-webkit-scrollbar-thumb {
        background: var(--chat-border) !important;
        border-radius: 2px !important;
      }
      
      #n8n-chat-container .n8n-chat-messages::-webkit-scrollbar-thumb:hover {
        background: var(--chat-text-light) !important;
      }
      
      /* Responsive adjustments */
      @media (max-width: 640px) {
        #n8n-chat-container .n8n-chat-message {
          max-width: 85% !important;
        }
        
        #n8n-chat-container .n8n-chat-messages {
          padding: 0.5rem !important;
        }
        
        #n8n-chat-container .n8n-chat-input-container {
          margin: 0.5rem !important;
        }
      }
      
      /* Remove default styles */
      #n8n-chat-container * {
        box-sizing: border-box !important;
      }
      
      /* Hide any headers or titles */
      #n8n-chat-container .n8n-chat-header,
      #n8n-chat-container .n8n-chat-title {
        display: none !important;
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
        target: '#n8n-chat-container',
        mode: 'fullscreen',
        chatInputKey: 'chatInput',
        chatSessionKey: 'sessionId',
        loadPreviousSession: true,
        enableStreaming: true,
        showWelcomeScreen: false,
        initialMessages: [
          '👋 Hi! I\\'m your AI assistant.',
          'What can I help you with today?'
        ],
        i18n: {
          en: {
            title: '',
            subtitle: '',
            inputPlaceholder: 'Ask me anything...',
          },
        },
      });
    `
    document.head.appendChild(script)

    // Cleanup function
    return () => {
      if (link.parentNode) link.parentNode.removeChild(link)
      if (style.parentNode) style.parentNode.removeChild(style)
      if (script.parentNode) script.parentNode.removeChild(script)
    }
  }, [])

  return (
    <div 
      id="n8n-chat-container" 
      ref={containerRef}
      style={{ 
        width: '100%', 
        height: '100%',
        position: 'relative'
      }}
    />
  )
}

export default EmbeddedChat
