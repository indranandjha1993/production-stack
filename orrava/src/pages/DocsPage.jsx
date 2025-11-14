import { Container } from '../components/ui/Container'

export function DocsPage() {
  return (
    <div className="pt-20 pb-16">
      <Container>
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-gray-900 mb-8">Documentation</h1>
          
          <div className="prose prose-lg max-w-none">
            <h2>Quick Start</h2>
            <p>Get started with Orrava in minutes. Add our chat widget to your website with just a few lines of code.</p>
            
            <h3>Installation</h3>
            <div className="bg-gray-900 rounded-lg p-4 mb-6">
              <code className="text-gray-100">npm install @orrava/chat-widget</code>
            </div>
            
            <h3>Basic Usage</h3>
            <div className="bg-gray-900 rounded-lg p-4 mb-6">
              <pre className="text-gray-100 text-sm">
{`import { OrravaChat } from '@orrava/chat-widget'

function App() {
  return (
    <div>
      <OrravaChat 
        webhookUrl="your-webhook-url"
        theme="light"
      />
    </div>
  )
}`}
              </pre>
            </div>
            
            <h3>Configuration</h3>
            <p>The chat widget supports various configuration options:</p>
            <ul>
              <li><strong>webhookUrl</strong>: Your n8n webhook URL (required)</li>
              <li><strong>theme</strong>: 'light' or 'dark' theme</li>
              <li><strong>className</strong>: Custom CSS classes</li>
            </ul>
          </div>
        </div>
      </Container>
    </div>
  )
}
