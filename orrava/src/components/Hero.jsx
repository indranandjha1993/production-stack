import { useState, useEffect, Suspense, lazy } from 'react'
import { LoadingSpinner } from './LoadingSpinner'

const EmbeddedChat = lazy(() => import('./EmbeddedChat'))

export function Hero() {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 200)
    return () => clearTimeout(timer)
  }, [])

  return (
    <section className="pt-24 pb-16 px-6 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-6xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left Content */}
          <div className={`space-y-8 transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
            {/* Badge */}
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-blue-50 border border-blue-100">
              <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
              <span className="text-blue-700 font-medium text-sm">AI-Powered Platform</span>
            </div>
            
            {/* Main Headline */}
            <div className="space-y-4">
              <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
                AI Agents
                <br />
                <span className="text-blue-600">Reimagined</span>
              </h1>
              <div className="w-16 h-1 bg-blue-600 rounded-full"></div>
            </div>
            
            {/* Description */}
            <p className="text-xl text-gray-600 leading-relaxed">
              Build intelligent AI agents that understand context, remember conversations, and deliver 
              exceptional customer experiences across every platform.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <button className="px-8 py-4 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors">
                Start Building Free
              </button>
              <button className="px-8 py-4 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:border-blue-300 hover:text-blue-600 transition-colors">
                Watch Demo
              </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-6 pt-8">
              {[
                { number: '50K+', label: 'Active Users' },
                { number: '99.9%', label: 'Uptime' },
                { number: '150+', label: 'Integrations' }
              ].map((stat, index) => (
                <div key={index} className="text-center">
                  <div className="text-2xl font-bold text-blue-600 mb-1">
                    {stat.number}
                  </div>
                  <div className="text-gray-600 text-sm font-medium">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right - Chat Interface */}
          <div className={`transition-all duration-700 delay-200 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
            <div className="relative">
              {/* Chat Container */}
              <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden h-[600px]">
                {/* Chat Header */}
                <div className="bg-blue-600 px-6 py-4 text-white">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="font-semibold">Orrava AI Assistant</h3>
                        <p className="text-blue-100 text-sm flex items-center">
                          <span className="w-2 h-2 bg-green-400 rounded-full mr-2"></span>
                          Online
                        </p>
                      </div>
                    </div>
                    <div className="text-blue-100 text-sm">
                      Try it now
                    </div>
                  </div>
                </div>

                {/* Chat Interface */}
                <div className="h-[calc(100%-80px)]">
                  <Suspense fallback={<LoadingSpinner />}>
                    <EmbeddedChat />
                  </Suspense>
                </div>
              </div>

              {/* Floating Badge */}
              <div className="absolute -top-3 -right-3 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                LIVE
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
