import { useState } from 'react'
import { Container } from '../components/ui/Container'
import { OrravaChat } from '../components/ui/OrravaChat'
import { Button } from '../components/ui/Button'

export function DemoPage() {
  const [showChat, setShowChat] = useState(false)

  return (
    <div className="pt-20 pb-16">
      <Container>
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-8">Live Demo</h1>
          <p className="text-xl text-gray-600 mb-12">
            Try our AI chat widget in action. Click the button below to start a conversation.
          </p>
          
          <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
            <h2 className="text-2xl font-semibold mb-6">Interactive Demo</h2>
            
            <div className="flex justify-center mb-8">
              <Button 
                onClick={() => setShowChat(!showChat)}
                variant={showChat ? 'secondary' : 'primary'}
              >
                {showChat ? 'Hide Chat' : 'Show Chat'}
              </Button>
            </div>
            
            <div className="relative h-96 bg-gradient-to-br from-slate-100 to-slate-200 rounded-lg overflow-hidden">
              <div className="absolute inset-0 flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <div className="text-6xl mb-4">💬</div>
                  <p>Your website content goes here</p>
                  <p className="text-sm">The chat widget will appear in the bottom-right corner</p>
                </div>
              </div>
              
              {showChat && (
                <div className="absolute bottom-6 right-6">
                  <OrravaChat 
                    webhookUrl="https://n8n.orrava.in/webhook/0d9e1c2b-c7ed-4561-b479-165a6496d63f"
                    className="relative"
                  />
                </div>
              )}
            </div>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-xl font-semibold mb-4">Features</h3>
              <ul className="text-left space-y-2">
                <li className="flex items-center">
                  <span className="text-green-500 mr-2">✓</span>
                  Real-time streaming responses
                </li>
                <li className="flex items-center">
                  <span className="text-green-500 mr-2">✓</span>
                  Smooth animations
                </li>
                <li className="flex items-center">
                  <span className="text-green-500 mr-2">✓</span>
                  Session management
                </li>
                <li className="flex items-center">
                  <span className="text-green-500 mr-2">✓</span>
                  Responsive design
                </li>
              </ul>
            </div>
            
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-xl font-semibold mb-4">Try These Prompts</h3>
              <ul className="text-left space-y-2 text-sm">
                <li className="bg-gray-50 p-2 rounded">"Tell me about Orrava"</li>
                <li className="bg-gray-50 p-2 rounded">"How does the pricing work?"</li>
                <li className="bg-gray-50 p-2 rounded">"Show me integration examples"</li>
                <li className="bg-gray-50 p-2 rounded">"What platforms do you support?"</li>
              </ul>
            </div>
          </div>
        </div>
      </Container>
    </div>
  )
}
