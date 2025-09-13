export function Features() {
  const features = [
    {
      icon: '🤖',
      title: 'AI-Powered Intelligence',
      description: 'Advanced language models with context awareness and natural conversation flow.',
      color: 'bg-blue-50 text-blue-600'
    },
    {
      icon: '🌐',
      title: 'Multi-Platform Integration',
      description: 'Connect seamlessly with WhatsApp, Telegram, web chat, and voice calls.',
      color: 'bg-green-50 text-green-600'
    },
    {
      icon: '⚡',
      title: 'Real-Time Processing',
      description: 'Lightning-fast responses with streaming capabilities for natural conversations.',
      color: 'bg-yellow-50 text-yellow-600'
    },
    {
      icon: '🔒',
      title: 'Enterprise Security',
      description: 'Bank-grade encryption, GDPR compliance, and comprehensive data protection.',
      color: 'bg-purple-50 text-purple-600'
    },
    {
      icon: '📊',
      title: 'Advanced Analytics',
      description: 'Detailed insights, conversation analytics, and performance metrics dashboard.',
      color: 'bg-indigo-50 text-indigo-600'
    },
    {
      icon: '🔧',
      title: 'No-Code Builder',
      description: 'Build complex AI workflows without writing code using our visual interface.',
      color: 'bg-red-50 text-red-600'
    }
  ]

  return (
    <section id="features" className="py-20 px-6 bg-white">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-blue-50 border border-blue-100 mb-6">
            <span className="text-blue-700 font-medium text-sm">Powerful Features</span>
          </div>
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Everything You Need to Build
            <br />
            <span className="text-blue-600">Exceptional AI Experiences</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            From intelligent conversations to seamless integrations, Orrava provides 
            enterprise-grade tools that scale with your business.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className="p-8 bg-gray-50 rounded-xl hover:bg-white hover:shadow-lg transition-all duration-300 border border-transparent hover:border-gray-200"
            >
              <div className={`w-12 h-12 rounded-lg ${feature.color} flex items-center justify-center mb-6`}>
                <span className="text-2xl">{feature.icon}</span>
              </div>
              
              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                {feature.title}
              </h3>
              
              <p className="text-gray-600 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>

        {/* CTA Section */}
        <div className="text-center mt-16">
          <div className="bg-blue-600 rounded-2xl p-12 text-white">
            <h3 className="text-3xl font-bold mb-4">
              Ready to Transform Your Customer Experience?
            </h3>
            <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
              Join thousands of businesses using Orrava to deliver exceptional AI-powered customer service.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="px-8 py-4 bg-white text-blue-600 font-semibold rounded-lg hover:bg-gray-50 transition-colors">
                Start Free Trial
              </button>
              <button className="px-8 py-4 border border-white text-white font-semibold rounded-lg hover:bg-white/10 transition-colors">
                Schedule Demo
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
