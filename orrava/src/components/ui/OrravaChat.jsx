import { useState, useRef, useEffect } from 'react'
import { cn } from '../../utils'

export function OrravaChat({ webhookUrl, className = '' }) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [sessionId] = useState(() => `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const sendMessage = async (e) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    const userMessage = { role: 'user', content: input, timestamp: Date.now() }
    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    // Add empty bot message for streaming
    const botMessageId = Date.now()
    const botMessage = { 
      role: 'assistant', 
      content: '',
      timestamp: botMessageId,
      id: botMessageId
    }
    setMessages(prev => [...prev, botMessage])

    try {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          chatInput: input,
          sessionId: sessionId
        })
      })

      if (response.ok) {
        const reader = response.body.getReader()
        const decoder = new TextDecoder()
        let buffer = ''

        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          buffer += decoder.decode(value, { stream: true })
          const lines = buffer.split('\n')
          buffer = lines.pop() || ''

          for (const line of lines) {
            if (line.trim()) {
              try {
                const parsed = JSON.parse(line)
                if (parsed.type === 'item' && parsed.content) {
                  setMessages(prev => prev.map(msg => 
                    msg.id === botMessageId 
                      ? { ...msg, content: msg.content + parsed.content }
                      : msg
                  ))
                }
              } catch {
                // Skip invalid JSON
              }
            }
          }
        }
      } else {
        console.error('Webhook error:', response.status, response.statusText)
        const errorText = await response.text()
        setMessages(prev => prev.map(msg => 
          msg.id === botMessageId 
            ? { ...msg, content: `Error ${response.status}: ${errorText}` }
            : msg
        ))
      }
    } catch (error) {
      console.error('Network error:', error)
      setMessages(prev => prev.map(msg => 
        msg.id === botMessageId 
          ? { ...msg, content: `Network error: ${error.message}` }
          : msg
      ))
    } finally {
      setIsLoading(false)
    }
  }

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-cyan-500 to-purple-600 text-white rounded-full shadow-lg hover:scale-110 transition-transform z-50"
      >
        💬
      </button>
    )
  }

  return (
    <div className={cn(
      'fixed bottom-6 right-6 w-96 h-[500px] bg-white rounded-lg shadow-2xl border flex flex-col z-50',
      className
    )}>
      {/* Header */}
      <div className="bg-gradient-to-r from-cyan-500 to-purple-600 text-white p-4 rounded-t-lg flex justify-between items-center">
        <h3 className="font-semibold">Orrava Assistant</h3>
        <button onClick={() => setIsOpen(false)} className="text-white/80 hover:text-white">
          ✕
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-gray-500 text-center py-8">
            👋 Hi! I'm your AI assistant. How can I help you today?
          </div>
        )}
        
        {messages.map((message, index) => (
          <div key={index} className={cn(
            'flex',
            message.role === 'user' ? 'justify-end' : 'justify-start'
          )}>
            <div className={cn(
              'max-w-[80%] p-3 rounded-lg text-sm whitespace-pre-wrap',
              message.role === 'user' 
                ? 'bg-gradient-to-r from-cyan-500 to-purple-600 text-white' 
                : 'bg-gray-100 text-gray-800'
            )}>
              {message.content}
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 p-3 rounded-lg">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={sendMessage} className="p-4 border-t">
        <div className="flex space-x-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-purple-600 text-white rounded-lg hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            ➤
          </button>
        </div>
      </form>
    </div>
  )
}
