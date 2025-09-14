import { Container } from '../ui/Container'
import { Button } from '../ui/Button'

export function About() {
  return (
    <section id="about" className="py-20 bg-white">
      <Container>
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-4xl font-bold text-gray-900 mb-6">
              Built for Developers, Loved by Users
            </h2>
            <p className="text-lg text-gray-600 mb-6">
              Orrava makes it incredibly easy to build and deploy conversational AI agents. 
              With our simple API and beautiful components, you can have a working chatbot 
              in minutes, not weeks.
            </p>
            <p className="text-lg text-gray-600 mb-8">
              Join thousands of developers who trust Orrava to power their customer 
              interactions across web, mobile, and messaging platforms.
            </p>
            <Button>Learn More</Button>
          </div>
          <div className="bg-gradient-to-br from-purple-100 to-cyan-100 rounded-2xl p-8">
            <div className="bg-white rounded-lg p-6 shadow-lg">
              <div className="flex items-center mb-4">
                <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
                <div className="w-3 h-3 bg-yellow-500 rounded-full mr-2"></div>
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              </div>
              <div className="font-mono text-sm text-gray-800">
                <div className="text-purple-600">import</div>
                <div className="ml-2">{'{ OrravaChat }'}</div>
                <div className="text-purple-600">from</div>
                <div className="ml-2 text-green-600">'@orrava/react'</div>
                <br />
                <div className="text-blue-600">{'<OrravaChat'}</div>
                <div className="ml-2">apiKey="your-key"</div>
                <div className="ml-2">theme="modern"</div>
                <div className="text-blue-600">{'/>'}</div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}
