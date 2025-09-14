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
    <section className="pt-24 pb-16 px-6 bg-gradient-to-br from-blue-50 via-white to-indigo-50 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-100 rounded-full opacity-20 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-indigo-100 rounded-full opacity-20 animate-pulse delay-1000"></div>
      </div>

      <div className="max-w-6xl mx-auto relative">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left Content */}
          <div className={`space-y-8 transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
            {/* Enhanced Badge */}
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 shadow-sm">
              <div className="w-2 h-2 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full mr-2 animate-pulse"></div>
              <span className="text-blue-700 font-semibold text-sm">🚀 AI-Powered Platform</span>
            </div>
            
            {/* Enhanced Main Headline */}
            <div className="space-y-6">
              <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
                AI Agents
                <br />
                <span className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-600 bg-clip-text text-transparent">
                  Reimagined
                </span>
              </h1>
              <div className="w-20 h-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full shadow-sm"></div>
            </div>
            
            {/* Enhanced Description */}
            <p className="text-xl text-gray-600 leading-relaxed">
              Build intelligent AI agents that understand context, remember conversations, and deliver 
              <span className="font-semibold text-blue-600"> exceptional customer experiences</span> across every platform.
            </p>

            {/* Enhanced CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <button className="group px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105">
                <span className="flex items-center justify-center">
                  Start Building Free
                  <svg className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </span>
              </button>
              <button className="group px-8 py-4 border-2 border-gray-300 text-gray-700 font-semibold rounded-xl hover:border-blue-300 hover:text-blue-600 hover:bg-blue-50 transition-all duration-300">
                <span className="flex items-center justify-center">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Watch Demo
                </span>
              </button>
            </div>

            {/* Enhanced Stats */}
            <div className="grid grid-cols-3 gap-6 pt-8">
              {[
                { number: '50K+', label: 'Active Users', icon: '👥' },
                { number: '99.9%', label: 'Uptime', icon: '⚡' },
                { number: '150+', label: 'Integrations', icon: '🔗' }
              ].map((stat, index) => (
                <div key={index} className="text-center group hover:scale-105 transition-transform duration-200">
                  <div className="text-sm mb-1">{stat.icon}</div>
                  <div className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-1">
                    {stat.number}
                  </div>
                  <div className="text-gray-600 text-sm font-medium">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Enhanced Right - Chat Interface */}
          <div className={`transition-all duration-700 delay-200 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
            <div className="relative">
              {/* Enhanced Chat Container */}
              <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden h-[450px] w-[380px] mx-auto transform hover:scale-105 transition-all duration-300">
                {/* Enhanced Chat Header */}
                <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 text-white">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="font-bold text-lg">Orrava AI Assistant</h3>
                        <p className="text-blue-100 text-sm flex items-center">
                          <span className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></span>
                          Online & Ready
                        </p>
                      </div>
                    </div>
                    <div className="text-blue-100 text-sm font-medium bg-white/10 px-3 py-1 rounded-full">
                      Try it now
                    </div>
                  </div>
                </div>

                {/* Chat Interface */}
                <div className="h-[calc(100%-88px)]">
                  <Suspense fallback={<LoadingSpinner />}>
                    <EmbeddedChat />
                  </Suspense>
                </div>
              </div>


            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
