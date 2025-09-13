import { useEffect, useRef } from 'react'

const ChatInterface = () => {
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

    // Create optimized styles
    const style = document.createElement('style')
    style.innerHTML = `
      /* Modern chat interface styles */
      div[id="n8n-chat-container"] {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif !important;
      }

      div[id="n8n-chat-container"] * {
        font-family: inherit !important;
      }

      /* Chat container */
      div[id="n8n-chat-container"] .n8n-chat {
        background: transparent !important;
        border: none !important;
        height: 100% !important;
      }

      /* Messages container */
      div[id="n8n-chat-container"] .n8n-chat-messages {
        background: rgba(255, 255, 255, 0.1) !important;
        backdrop-filter: blur(20px) !important;
        border-radius: 20px !important;
        border: 1px solid rgba(255, 255, 255, 0.2) !important;
        margin: 20px !important;
        padding: 20px !important;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1) !important;
      }

      /* User messages */
      div[id="n8n-chat-container"] .n8n-chat-message.user,
      div[id="n8n-chat-container"] .n8n-chat-message[data-type="user"] {
        background: rgba(255, 255, 255, 0.9) !important;
        color: #2d3748 !important;
        border-radius: 20px 20px 6px 20px !important;
        padding: 14px 18px !important;
        margin: 10px 16px 10px auto !important;
        max-width: 75% !important;
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1) !important;
        font-weight: 500 !important;
      }

      div[id="n8n-chat-container"] .n8n-chat-message.user *,
      div[id="n8n-chat-container"] .n8n-chat-message[data-type="user"] * {
        color: #2d3748 !important;
      }

      /* Bot messages */
      div[id="n8n-chat-container"] .n8n-chat-message.bot,
      div[id="n8n-chat-container"] .n8n-chat-message[data-type="bot"],
      div[id="n8n-chat-container"] .n8n-chat-message:not(.user):not([data-type="user"]) {
        background: rgba(255, 255, 255, 0.15) !important;
        color: #ffffff !important;
        border-radius: 20px 20px 20px 6px !important;
        padding: 14px 18px !important;
        margin: 10px auto 10px 16px !important;
        max-width: 75% !important;
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1) !important;
        border: 1px solid rgba(255, 255, 255, 0.2) !important;
      }

      div[id="n8n-chat-container"] .n8n-chat-message.bot *,
      div[id="n8n-chat-container"] .n8n-chat-message[data-type="bot"] *,
      div[id="n8n-chat-container"] .n8n-chat-message:not(.user):not([data-type="user"]) * {
        color: #ffffff !important;
      }

      /* Input container */
      div[id="n8n-chat-container"] .n8n-chat-input-container {
        background: rgba(255, 255, 255, 0.15) !important;
        backdrop-filter: blur(20px) !important;
        border: 1px solid rgba(255, 255, 255, 0.3) !important;
        border-radius: 25px !important;
        margin: 20px !important;
        padding: 6px !important;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1) !important;
      }

      /* Input field */
      div[id="n8n-chat-container"] .n8n-chat-input {
        background: transparent !important;
        border: none !important;
        color: #ffffff !important;
        font-size: 16px !important;
        padding: 14px 18px !important;
        outline: none !important;
        resize: none !important;
      }

      div[id="n8n-chat-container"] .n8n-chat-input::placeholder {
        color: rgba(255, 255, 255, 0.7) !important;
      }

      /* Send button */
      div[id="n8n-chat-container"] .n8n-chat-send-button {
        background: rgba(255, 255, 255, 0.9) !important;
        color: #667eea !important;
        border: none !important;
        border-radius: 18px !important;
        padding: 10px 14px !important;
        margin: 4px !important;
        font-weight: 600 !important;
        cursor: pointer !important;
        transition: all 0.2s ease !important;
      }

      div[id="n8n-chat-container"] .n8n-chat-send-button:hover {
        background: rgba(255, 255, 255, 1) !important;
        transform: scale(1.05) !important;
      }

      /* Typing indicator */
      div[id="n8n-chat-container"] .n8n-chat-typing {
        color: rgba(255, 255, 255, 0.8) !important;
        font-style: italic !important;
        margin: 10px 16px !important;
      }

      /* Scrollbar */
      div[id="n8n-chat-container"] .n8n-chat-messages::-webkit-scrollbar {
        width: 6px;
      }

      div[id="n8n-chat-container"] .n8n-chat-messages::-webkit-scrollbar-track {
        background: rgba(255, 255, 255, 0.1);
        border-radius: 3px;
      }

      div[id="n8n-chat-container"] .n8n-chat-messages::-webkit-scrollbar-thumb {
        background: rgba(255, 255, 255, 0.3);
        border-radius: 3px;
      }

      /* Responsive design */
      @media (max-width: 768px) {
        div[id="n8n-chat-container"] .n8n-chat-message {
          max-width: 85% !important;
          margin-left: 12px !important;
          margin-right: 12px !important;
        }
        
        div[id="n8n-chat-container"] .n8n-chat-messages {
          margin: 16px !important;
          padding: 16px !important;
        }
        
        div[id="n8n-chat-container"] .n8n-chat-input-container {
          margin: 16px !important;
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
        target: '#n8n-chat-container',
        mode: 'fullscreen',
        chatInputKey: 'chatInput',
        chatSessionKey: 'sessionId',
        loadPreviousSession: true,
        enableStreaming: true,
        showWelcomeScreen: false,
        initialMessages: [
          'Hello! I\\'m Orrava AI, your intelligent assistant. ✨',
          'How can I help you today?'
        ],
        i18n: {
          en: {
            title: 'Orrava AI',
            subtitle: 'Your AI Assistant',
            inputPlaceholder: 'Type your message...',
          },
        },
      });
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
    }
  }, [])

  return (
    <div 
      id="n8n-chat-container" 
      ref={containerRef}
      className="w-full h-full"
      role="main"
      aria-label="Chat interface"
    />
  )
}

export default ChatInterface
