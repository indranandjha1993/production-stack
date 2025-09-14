export function Features() {
  const features = [
    {
      icon: '🤖',
      title: 'AI-Powered Intelligence',
      description: 'Advanced language models with context awareness and natural conversation flow.',
      color: 'from-cyan-400 to-blue-500'
    },
    {
      icon: '🌐',
      title: 'Multi-Platform Integration',
      description: 'Connect seamlessly with WhatsApp, Telegram, web chat, and voice calls.',
      color: 'from-green-400 to-emerald-500'
    },
    {
      icon: '⚡',
      title: 'Real-Time Processing',
      description: 'Lightning-fast responses with streaming capabilities for natural conversations.',
      color: 'from-yellow-400 to-orange-500'
    },
    {
      icon: '🔒',
      title: 'Enterprise Security',
      description: 'Bank-grade encryption, GDPR compliance, and comprehensive data protection.',
      color: 'from-purple-400 to-pink-500'
    },
    {
      icon: '📊',
      title: 'Advanced Analytics',
      description: 'Detailed insights, conversation analytics, and performance metrics dashboard.',
      color: 'from-indigo-400 to-purple-500'
    },
    {
      icon: '🔧',
      title: 'Easy Integration',
      description: 'Simple API integration with comprehensive documentation and SDK support.',
      color: 'from-pink-400 to-red-500'
    }
  ]

  return (
    <section id="features" className="py-24 bg-slate-900 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gradient-to-r from-cyan-500/10 to-purple-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-gradient-to-r from-pink-500/10 to-red-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-cyan-500/10 to-purple-500/10 border border-cyan-500/20 backdrop-blur-sm mb-6">
            <span className="text-cyan-300 font-semibold text-sm">✨ POWERFUL FEATURES</span>
          </div>
          <h2 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-200 to-purple-300 mb-6">
            Everything You Need
          </h2>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto">
            Build intelligent AI agents with cutting-edge features designed for the future of conversational AI.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className="group relative p-8 bg-slate-800/50 backdrop-blur-xl rounded-2xl border border-slate-700/50 hover:border-cyan-500/30 transition-all duration-500 hover:scale-105"
            >
              {/* Glowing Border Effect */}
              <div className="absolute -inset-0.5 bg-gradient-to-r opacity-0 group-hover:opacity-30 rounded-2xl blur transition-opacity duration-500"
                   style={{ backgroundImage: `linear-gradient(135deg, var(--tw-gradient-stops))` }}></div>
              
              <div className="relative">
                {/* Icon */}
                <div className={`w-16 h-16 bg-gradient-to-r ${feature.color} rounded-2xl flex items-center justify-center text-2xl mb-6 group-hover:scale-110 transition-transform duration-300`}>
                  {feature.icon}
                </div>

                {/* Content */}
                <h3 className="text-xl font-bold text-white mb-4 group-hover:text-cyan-300 transition-colors duration-300">
                  {feature.title}
                </h3>
                <p className="text-gray-400 leading-relaxed group-hover:text-gray-300 transition-colors duration-300">
                  {feature.description}
                </p>

                {/* Hover Arrow */}
                <div className="mt-6 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
                  <svg className="w-6 h-6 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="text-center mt-16">
          <button className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-semibold rounded-xl hover:from-cyan-400 hover:to-purple-500 transition-all duration-300 shadow-lg hover:shadow-cyan-500/25 hover:scale-105">
            Explore All Features
          </button>
        </div>
      </div>
    </section>
  )
}
