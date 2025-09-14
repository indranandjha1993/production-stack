import { useEffect, useRef } from 'react'

const EmbeddedChat = () => {
  const containerRef = useRef(null)
  const chatInitialized = useRef(false)

  useEffect(() => {
    if (!containerRef.current || chatInitialized.current) return

    const initializeChat = async () => {
      try {
        // Load n8n chat CSS
        const link = document.createElement('link')
        link.href = 'https://cdn.jsdelivr.net/npm/@n8n/chat/dist/style.css'
        link.rel = 'stylesheet'
        document.head.appendChild(link)

        // Add custom futuristic styling
        const style = document.createElement('style')
        style.innerHTML = `
          :root {
            --chat--color-primary: #06b6d4;
            --chat--color-primary-shade-50: #0891b2;
            --chat--color-primary-shade-100: #0e7490;
            --chat--color-secondary: #8b5cf6;
            --chat--color-secondary-shade-50: #7c3aed;
            --chat--color-white: #ffffff;
            --chat--color-light: #f1f5f9;
            --chat--color-light-shade-50: #e2e8f0;
            --chat--color-light-shade-100: #cbd5e1;
            --chat--color-medium: #64748b;
            --chat--color-dark: #1e293b;
            --chat--color-disabled: #64748b;
            --chat--color-typing: #475569;
            --chat--spacing: 1rem;
            --chat--border-radius: 1rem;
            --chat--transition-duration: 0.3s;
            --chat--window--width: 100%;
            --chat--window--height: 100%;
          }

          #${containerRef.current?.id || 'n8n-chat'} {
            font-family: 'Inter', sans-serif !important;
            background: rgba(30, 41, 59, 0.95) !important;
            backdrop-filter: blur(20px) !important;
            border-radius: 1rem !important;
            border: 1px solid rgba(71, 85, 105, 0.5) !important;
            overflow: hidden !important;
          }

          #${containerRef.current?.id || 'n8n-chat'} .n8n-chat-window {
            background: transparent !important;
            border: none !important;
            border-radius: 1rem !important;
          }

          #${containerRef.current?.id || 'n8n-chat'} .n8n-chat-messages {
            background: transparent !important;
            padding: 1rem !important;
          }

          #${containerRef.current?.id || 'n8n-chat'} .n8n-chat-message {
            margin: 0.5rem 0 !important;
            border-radius: 1rem !important;
            padding: 0.75rem 1rem !important;
            font-size: 0.875rem !important;
            line-height: 1.5 !important;
            max-width: 80% !important;
          }

          #${containerRef.current?.id || 'n8n-chat'} .n8n-chat-message.user {
            background: linear-gradient(135deg, #06b6d4, #8b5cf6) !important;
            color: white !important;
            border: none !important;
            margin-left: auto !important;
            border-radius: 1rem 1rem 0.25rem 1rem !important;
          }

          #${containerRef.current?.id || 'n8n-chat'} .n8n-chat-message.bot {
            background: rgba(51, 65, 85, 0.8) !important;
            color: #f1f5f9 !important;
            border: 1px solid rgba(71, 85, 105, 0.5) !important;
            margin-right: auto !important;
            border-radius: 1rem 1rem 1rem 0.25rem !important;
          }

          #${containerRef.current?.id || 'n8n-chat'} .n8n-chat-input-container {
            background: rgba(30, 41, 59, 0.8) !important;
            border: 1px solid rgba(71, 85, 105, 0.5) !important;
            border-radius: 1.5rem !important;
            margin: 1rem !important;
            padding: 0.5rem !important;
            display: flex !important;
            align-items: center !important;
            gap: 0.5rem !important;
          }

          #${containerRef.current?.id || 'n8n-chat'} .n8n-chat-input {
            background: transparent !important;
            border: none !important;
            color: #f1f5f9 !important;
            padding: 0.5rem 1rem !important;
            outline: none !important;
            flex: 1 !important;
            font-size: 0.875rem !important;
          }

          #${containerRef.current?.id || 'n8n-chat'} .n8n-chat-input::placeholder {
            color: #94a3b8 !important;
          }

          #${containerRef.current?.id || 'n8n-chat'} .n8n-chat-send-button {
            background: linear-gradient(135deg, #06b6d4, #8b5cf6) !important;
            color: white !important;
            border: none !important;
            border-radius: 1.25rem !important;
            width: 2.5rem !important;
            height: 2.5rem !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            cursor: pointer !important;
            transition: all 0.2s ease !important;
          }

          #${containerRef.current?.id || 'n8n-chat'} .n8n-chat-send-button:hover {
            background: linear-gradient(135deg, #0891b2, #7c3aed) !important;
            transform: scale(1.05) !important;
          }

          #${containerRef.current?.id || 'n8n-chat'} .n8n-chat-typing {
            background: rgba(51, 65, 85, 0.8) !important;
            color: #94a3b8 !important;
            border: 1px solid rgba(71, 85, 105, 0.5) !important;
            border-radius: 1rem 1rem 1rem 0.25rem !important;
            padding: 0.75rem 1rem !important;
            margin: 0.5rem auto 0.5rem 0 !important;
            font-style: italic !important;
          }

          #${containerRef.current?.id || 'n8n-chat'} ::-webkit-scrollbar {
            width: 4px !important;
          }

          #${containerRef.current?.id || 'n8n-chat'} ::-webkit-scrollbar-track {
            background: rgba(30, 41, 59, 0.5) !important;
          }

          #${containerRef.current?.id || 'n8n-chat'} ::-webkit-scrollbar-thumb {
            background: linear-gradient(135deg, #06b6d4, #8b5cf6) !important;
            border-radius: 2px !important;
          }
        `
        document.head.appendChild(style)

        // Wait for CSS to load
        await new Promise(resolve => {
          link.onload = resolve
          setTimeout(resolve, 1000)
        })

        // Dynamic import of n8n chat
        const { createChat } = await import('https://cdn.jsdelivr.net/npm/@n8n/chat/dist/chat.bundle.es.js')
        
        // Create unique target ID
        const targetId = 'n8n-chat-' + Date.now()
        containerRef.current.id = targetId

        // Initialize chat with proper configuration
        createChat({
          webhookUrl: 'https://n8n.orrava.in/webhook/0d9e1c2b-c7ed-4561-b479-165a6496d63f',
          target: `#${targetId}`,
          mode: 'fullscreen',
          enableStreaming: true,
          loadPreviousSession: true,
          showWelcomeScreen: false,
          chatInputKey: 'chatInput',
          chatSessionKey: 'sessionId',
          initialMessages: [
            'Hi there! 👋',
            'I\'m Orrava AI Assistant. How can I help you today?'
          ],
          i18n: {
            en: {
              title: 'Orrava AI Assistant',
              subtitle: 'Experience the future of conversational AI',
              inputPlaceholder: 'Type your message...',
              getStarted: 'Start Conversation',
              footer: 'Powered by Orrava'
            },
          },
        })

        chatInitialized.current = true
      } catch (error) {
        console.error('Failed to initialize n8n chat:', error)
      }
    }

    setTimeout(initializeChat, 100)

    return () => {
      chatInitialized.current = false
    }
  }, [])

  return (
    <div 
      ref={containerRef}
      style={{ 
        width: '100%', 
        height: '100%',
        minHeight: '400px',
        position: 'relative'
      }}
    />
  )
}

export default EmbeddedChat
