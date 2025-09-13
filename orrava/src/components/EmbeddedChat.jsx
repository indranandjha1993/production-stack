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

    // Add custom CSS for crisp, compact design
    const style = document.createElement('style')
    style.innerHTML = `
      :root {
        --chat--color-primary: #2563eb;
        --chat--color-secondary: #2563eb;
        --chat--color-white: #ffffff;
        --chat--color-light: #f8fafc;
        --chat--color-medium: #e2e8f0;
        --chat--color-dark: #1e293b;
        --chat--spacing: 0.75rem;
        --chat--border-radius: 12px;
        --chat--message--border-radius: 16px;
      }
      
      #n8n-chat-container {
        width: 100% !important;
        height: 100% !important;
        position: relative !important;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
      }
      
      #n8n-chat-container .n8n-chat {
        background: #f8fafc !important;
        border: none !important;
        border-radius: 0 !important;
        height: 100% !important;
        box-shadow: none !important;
      }
      
      /* Header styling */
      #n8n-chat-container .n8n-chat-header {
        background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%) !important;
        padding: 1rem !important;
        border-radius: 0 !important;
        border: none !important;
        box-shadow: 0 2px 8px rgba(37, 99, 235, 0.15) !important;
      }
      
      #n8n-chat-container .n8n-chat-header h1 {
        color: white !important;
        font-size: 1.125rem !important;
        font-weight: 600 !important;
        margin: 0 !important;
      }
      
      #n8n-chat-container .n8n-chat-header p {
        color: rgba(255, 255, 255, 0.8) !important;
        font-size: 0.875rem !important;
        margin: 0.25rem 0 0 0 !important;
      }
      
      /* Messages area */
      #n8n-chat-container .n8n-chat-messages {
        padding: 1rem !important;
        background: #f8fafc !important;
        gap: 0.75rem !important;
      }
      
      /* User messages */
      #n8n-chat-container .n8n-chat-message.user {
        background: #2563eb !important;
        color: white !important;
        border-radius: 16px 16px 4px 16px !important;
        padding: 0.75rem 1rem !important;
        margin: 0.25rem 0 0.25rem auto !important;
        max-width: 75% !important;
        font-size: 0.875rem !important;
        line-height: 1.4 !important;
        box-shadow: 0 2px 8px rgba(37, 99, 235, 0.2) !important;
        border: none !important;
      }
      
      /* Bot messages */
      #n8n-chat-container .n8n-chat-message.bot {
        background: white !important;
        color: #1e293b !important;
        border-radius: 16px 16px 16px 4px !important;
        padding: 0.75rem 1rem !important;
        margin: 0.25rem auto 0.25rem 0 !important;
        max-width: 75% !important;
        font-size: 0.875rem !important;
        line-height: 1.5 !important;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08) !important;
        border: 1px solid #e2e8f0 !important;
      }
      
      /* Input area */
      #n8n-chat-container .n8n-chat-input-container {
        background: white !important;
        border: 1px solid #e2e8f0 !important;
        border-radius: 12px !important;
        margin: 1rem !important;
        padding: 0.5rem !important;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06) !important;
        position: sticky !important;
        bottom: 0 !important;
      }
      
      #n8n-chat-container .n8n-chat-input {
        background: transparent !important;
        border: none !important;
        color: #1e293b !important;
        font-size: 0.875rem !important;
        padding: 0.75rem !important;
        outline: none !important;
        resize: none !important;
        font-family: inherit !important;
        line-height: 1.4 !important;
      }
      
      #n8n-chat-container .n8n-chat-input::placeholder {
        color: #64748b !important;
      }
      
      #n8n-chat-container .n8n-chat-send-button {
        background: #2563eb !important;
        color: white !important;
        border: none !important;
        border-radius: 8px !important;
        padding: 0.5rem 0.75rem !important;
        font-weight: 500 !important;
        cursor: pointer !important;
        transition: all 0.2s !important;
        font-size: 0.875rem !important;
      }
      
      #n8n-chat-container .n8n-chat-send-button:hover {
        background: #1d4ed8 !important;
        transform: translateY(-1px) !important;
        box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3) !important;
      }
      
      /* Typing indicator */
      #n8n-chat-container .n8n-chat-typing {
        background: white !important;
        border-radius: 16px 16px 16px 4px !important;
        padding: 0.75rem 1rem !important;
        margin: 0.25rem auto 0.25rem 0 !important;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08) !important;
        border: 1px solid #e2e8f0 !important;
        color: #64748b !important;
        font-size: 0.875rem !important;
      }
      
      /* Scrollbar */
      #n8n-chat-container .n8n-chat-messages::-webkit-scrollbar {
        width: 4px !important;
      }
      
      #n8n-chat-container .n8n-chat-messages::-webkit-scrollbar-track {
        background: transparent !important;
      }
      
      #n8n-chat-container .n8n-chat-messages::-webkit-scrollbar-thumb {
        background: #cbd5e1 !important;
        border-radius: 2px !important;
      }
      
      #n8n-chat-container .n8n-chat-messages::-webkit-scrollbar-thumb:hover {
        background: #94a3b8 !important;
      }
      
      /* Remove any default margins/padding */
      #n8n-chat-container * {
        box-sizing: border-box !important;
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
          'Hello! I\\'m your AI assistant.',
          'How can I help you today?'
        ],
        i18n: {
          en: {
            title: 'Orrava AI Assistant',
            subtitle: 'Online & Ready to Help',
            inputPlaceholder: 'Type your message...',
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
