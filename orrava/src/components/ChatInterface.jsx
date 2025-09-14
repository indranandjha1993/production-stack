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

    // Enhanced modern chat interface styles
    const style = document.createElement('style')
    style.innerHTML = `
      :root {
        --chat-primary: #3b82f6;
        --chat-primary-dark: #2563eb;
        --chat-bg: #f8fafc;
        --chat-surface: #ffffff;
        --chat-border: #e5e7eb;
        --chat-text: #111827;
        --chat-text-light: #6b7280;
        --chat-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
        --chat-shadow-lg: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
      }

      /* Main container with gradient background */
      div[id="n8n-chat-container"] {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Inter', Roboto, sans-serif !important;
        height: 100vh !important;
        width: 100vw !important;
        position: fixed !important;
        top: 0 !important;
        left: 0 !important;
        z-index: 1000 !important;
      }

      div[id="n8n-chat-container"] * {
        font-family: inherit !important;
        box-sizing: border-box !important;
      }

      /* Chat container */
      div[id="n8n-chat-container"] .n8n-chat {
        background: transparent !important;
        border: none !important;
        height: 100% !important;
        display: flex !important;
        flex-direction: column !important;
        max-width: 800px !important;
        margin: 0 auto !important;
        padding: 2rem !important;
      }

      /* Messages container with glassmorphism */
      div[id="n8n-chat-container"] .n8n-chat-messages {
        flex: 1 !important;
        background: rgba(255, 255, 255, 0.1) !important;
        backdrop-filter: blur(20px) !important;
        border-radius: 24px !important;
        border: 1px solid rgba(255, 255, 255, 0.2) !important;
        margin-bottom: 1.5rem !important;
        padding: 1.5rem !important;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1) !important;
        overflow-y: auto !important;
        display: flex !important;
        flex-direction: column !important;
        gap: 0.75rem !important;
      }

      /* Message animations */
      div[id="n8n-chat-container"] .n8n-chat-message {
        animation: messageSlide 0.4s ease-out !important;
        max-width: 75% !important;
        word-wrap: break-word !important;
        font-size: 0.9rem !important;
        line-height: 1.5 !important;
      }

      @keyframes messageSlide {
        from { 
          opacity: 0; 
          transform: translateY(15px) scale(0.95); 
        }
        to { 
          opacity: 1; 
          transform: translateY(0) scale(1); 
        }
      }

      /* User messages - elegant white design */
      div[id="n8n-chat-container"] .n8n-chat-message.user,
      div[id="n8n-chat-container"] .n8n-chat-message[data-type="user"] {
        background: rgba(255, 255, 255, 0.95) !important;
        color: #2d3748 !important;
        border-radius: 20px 20px 6px 20px !important;
        padding: 1rem 1.25rem !important;
        margin: 0.25rem 0 0.25rem auto !important;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15) !important;
        font-weight: 500 !important;
        backdrop-filter: blur(10px) !important;
        border: 1px solid rgba(255, 255, 255, 0.3) !important;
      }

      div[id="n8n-chat-container"] .n8n-chat-message.user *,
      div[id="n8n-chat-container"] .n8n-chat-message[data-type="user"] * {
        color: #2d3748 !important;
      }

      /* Bot messages - translucent with accent */
      div[id="n8n-chat-container"] .n8n-chat-message.bot,
      div[id="n8n-chat-container"] .n8n-chat-message[data-type="bot"],
      div[id="n8n-chat-container"] .n8n-chat-message:not(.user):not([data-type="user"]) {
        background: rgba(255, 255, 255, 0.15) !important;
        color: #ffffff !important;
        border-radius: 20px 20px 20px 6px !important;
        padding: 1rem 1.25rem !important;
        margin: 0.25rem auto 0.25rem 0 !important;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15) !important;
        border: 1px solid rgba(255, 255, 255, 0.25) !important;
        backdrop-filter: blur(10px) !important;
        position: relative !important;
      }

      /* Bot message accent line */
      div[id="n8n-chat-container"] .n8n-chat-message.bot::before,
      div[id="n8n-chat-container"] .n8n-chat-message[data-type="bot"]::before,
      div[id="n8n-chat-container"] .n8n-chat-message:not(.user):not([data-type="user"])::before {
        content: '' !important;
        position: absolute !important;
        left: 0 !important;
        top: 0 !important;
        bottom: 0 !important;
        width: 4px !important;
        background: linear-gradient(135deg, #60a5fa, #3b82f6) !important;
        border-radius: 20px 0 0 20px !important;
      }

      div[id="n8n-chat-container"] .n8n-chat-message.bot *,
      div[id="n8n-chat-container"] .n8n-chat-message[data-type="bot"] *,
      div[id="n8n-chat-container"] .n8n-chat-message:not(.user):not([data-type="user"]) * {
        color: #ffffff !important;
      }

      /* Input container - floating glassmorphism */
      div[id="n8n-chat-container"] .n8n-chat-input-container {
        background: rgba(255, 255, 255, 0.15) !important;
        backdrop-filter: blur(20px) !important;
        border: 1px solid rgba(255, 255, 255, 0.3) !important;
        border-radius: 28px !important;
        padding: 0.5rem !important;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1) !important;
        display: flex !important;
        align-items: center !important;
        gap: 0.75rem !important;
        transition: all 0.3s ease !important;
      }

      div[id="n8n-chat-container"] .n8n-chat-input-container:focus-within {
        border-color: rgba(255, 255, 255, 0.5) !important;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2), 0 0 0 4px rgba(255, 255, 255, 0.1) !important;
        transform: translateY(-2px) !important;
      }

      /* Input field */
      div[id="n8n-chat-container"] .n8n-chat-input {
        flex: 1 !important;
        background: transparent !important;
        border: none !important;
        color: #ffffff !important;
        font-size: 1rem !important;
        padding: 1rem 1.25rem !important;
        outline: none !important;
        resize: none !important;
        font-weight: 400 !important;
        min-height: 24px !important;
        max-height: 120px !important;
      }

      div[id="n8n-chat-container"] .n8n-chat-input::placeholder {
        color: rgba(255, 255, 255, 0.7) !important;
        font-weight: 400 !important;
      }

      /* Send button - modern circular design */
      div[id="n8n-chat-container"] .n8n-chat-send-button {
        background: rgba(255, 255, 255, 0.9) !important;
        color: #667eea !important;
        border: none !important;
        border-radius: 22px !important;
        width: 44px !important;
        height: 44px !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        cursor: pointer !important;
        transition: all 0.3s ease !important;
        font-size: 0 !important;
        margin: 0 !important;
        padding: 0 !important;
        flex-shrink: 0 !important;
        font-weight: 600 !important;
      }

      div[id="n8n-chat-container"] .n8n-chat-send-button::before {
        content: '→' !important;
        font-size: 20px !important;
        font-weight: bold !important;
        display: block !important;
        color: #667eea !important;
      }

      div[id="n8n-chat-container"] .n8n-chat-send-button:hover {
        background: rgba(255, 255, 255, 1) !important;
        transform: scale(1.1) rotate(5deg) !important;
        box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2) !important;
      }

      div[id="n8n-chat-container"] .n8n-chat-send-button:active {
        transform: scale(0.95) !important;
      }

      /* Typing indicator */
      div[id="n8n-chat-container"] .n8n-chat-typing {
        background: rgba(255, 255, 255, 0.15) !important;
        color: rgba(255, 255, 255, 0.8) !important;
        border-radius: 20px 20px 20px 6px !important;
        padding: 1rem 1.25rem !important;
        margin: 0.25rem auto 0.25rem 0 !important;
        font-style: italic !important;
        backdrop-filter: blur(10px) !important;
        border: 1px solid rgba(255, 255, 255, 0.25) !important;
        position: relative !important;
      }

      div[id="n8n-chat-container"] .n8n-chat-typing::before {
        content: '' !important;
        position: absolute !important;
        left: 0 !important;
        top: 0 !important;
        bottom: 0 !important;
        width: 4px !important;
        background: rgba(255, 255, 255, 0.5) !important;
        border-radius: 20px 0 0 20px !important;
        animation: typingPulse 1.5s ease-in-out infinite !important;
      }

      @keyframes typingPulse {
        0%, 100% { opacity: 0.3; }
        50% { opacity: 1; }
      }

      /* Custom scrollbar */
      div[id="n8n-chat-container"] .n8n-chat-messages::-webkit-scrollbar {
        width: 6px !important;
      }

      div[id="n8n-chat-container"] .n8n-chat-messages::-webkit-scrollbar-track {
        background: rgba(255, 255, 255, 0.1) !important;
        border-radius: 3px !important;
      }

      div[id="n8n-chat-container"] .n8n-chat-messages::-webkit-scrollbar-thumb {
        background: rgba(255, 255, 255, 0.3) !important;
        border-radius: 3px !important;
      }

      div[id="n8n-chat-container"] .n8n-chat-messages::-webkit-scrollbar-thumb:hover {
        background: rgba(255, 255, 255, 0.5) !important;
      }

      /* Responsive design */
      @media (max-width: 768px) {
        div[id="n8n-chat-container"] .n8n-chat {
          padding: 1rem !important;
        }
        
        div[id="n8n-chat-container"] .n8n-chat-message {
          max-width: 85% !important;
        }
        
        div[id="n8n-chat-container"] .n8n-chat-messages {
          padding: 1rem !important;
          margin-bottom: 1rem !important;
        }
        
        div[id="n8n-chat-container"] .n8n-chat-input {
          font-size: 0.9rem !important;
          padding: 0.875rem 1rem !important;
        }
      }

      /* Hide headers */
      div[id="n8n-chat-container"] .n8n-chat-header,
      div[id="n8n-chat-container"] .n8n-chat-title {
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
          '✨ Hello! I\\'m Orrava AI, your intelligent assistant.',
          'What would you like to explore today?'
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
