export function About() {
  const stats = [
    { number: '50K+', label: 'Active Users' },
    { number: '99.9%', label: 'Uptime' },
    { number: '150+', label: 'Integrations' },
    { number: '24/7', label: 'Support' }
  ]

  const team = [
    {
      name: 'Sarah Chen',
      role: 'CEO & Co-founder',
      image: '👩‍💼',
      bio: 'Former AI researcher at Google, passionate about democratizing AI.'
    },
    {
      name: 'Marcus Rodriguez',
      role: 'CTO & Co-founder',
      image: '👨‍💻',
      bio: 'Ex-Microsoft engineer with 15+ years in conversational AI.'
    },
    {
      name: 'Emily Watson',
      role: 'Head of Product',
      image: '👩‍🎨',
      bio: 'Design thinking expert focused on user-centric AI experiences.'
    }
  ]

  return (
    <section id="about" className="py-20 px-6 bg-white">
      <div className="max-w-6xl mx-auto">
        {/* Mission Section */}
        <div className="text-center mb-20">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-blue-50 border border-blue-100 mb-6">
            <span className="text-blue-700 font-medium text-sm">Our Mission</span>
          </div>
          <h2 className="text-4xl font-bold text-gray-900 mb-6">
            Making AI Conversations
            <br />
            <span className="text-blue-600">Human and Meaningful</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            We believe every business deserves AI that understands context, remembers conversations, 
            and delivers experiences that feel genuinely helpful. That's why we built Orrava.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-20">
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <div className="text-4xl font-bold text-blue-600 mb-2">
                {stat.number}
              </div>
              <div className="text-gray-600 font-medium">
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* Story Section */}
        <div className="grid lg:grid-cols-2 gap-16 items-center mb-20">
          <div>
            <h3 className="text-3xl font-bold text-gray-900 mb-6">Our Story</h3>
            <div className="space-y-4 text-gray-600 leading-relaxed">
              <p>
                Founded in 2023, Orrava emerged from a simple frustration: existing chatbots 
                felt robotic and disconnected from real customer needs.
              </p>
              <p>
                Our founding team, with backgrounds from Google, Microsoft, and leading AI 
                research labs, set out to build something different—AI that truly understands 
                and remembers.
              </p>
              <p>
                Today, we're proud to serve thousands of businesses worldwide, from startups 
                to Fortune 500 companies, helping them create meaningful connections with 
                their customers.
              </p>
            </div>
          </div>
          <div className="bg-gradient-to-br from-blue-50 to-indigo-100 rounded-2xl p-12 text-center">
            <div className="text-6xl mb-4">🚀</div>
            <h4 className="text-2xl font-bold text-gray-900 mb-4">
              Trusted by 50,000+ Users
            </h4>
            <p className="text-gray-600">
              From small businesses to enterprise companies, 
              Orrava powers conversations that matter.
            </p>
          </div>
        </div>

        {/* Team Section */}
        <div className="text-center mb-12">
          <h3 className="text-3xl font-bold text-gray-900 mb-4">Meet Our Team</h3>
          <p className="text-xl text-gray-600">
            The passionate people behind Orrava's innovation
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-20">
          {team.map((member, index) => (
            <div key={index} className="text-center p-6 rounded-xl hover:bg-gray-50 transition-colors">
              <div className="text-6xl mb-4">{member.image}</div>
              <h4 className="text-xl font-bold text-gray-900 mb-2">{member.name}</h4>
              <p className="text-blue-600 font-medium mb-4">{member.role}</p>
              <p className="text-gray-600 text-sm leading-relaxed">{member.bio}</p>
            </div>
          ))}
        </div>

        {/* Values Section */}
        <div className="bg-gray-50 rounded-2xl p-12">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-bold text-gray-900 mb-4">Our Values</h3>
            <p className="text-xl text-gray-600">What drives us every day</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: '🎯',
                title: 'Customer First',
                description: 'Every decision starts with how it benefits our users.'
              },
              {
                icon: '🔬',
                title: 'Innovation',
                description: 'We push the boundaries of what AI conversations can achieve.'
              },
              {
                icon: '🤝',
                title: 'Transparency',
                description: 'Open communication and honest relationships with everyone.'
              }
            ].map((value, index) => (
              <div key={index} className="text-center">
                <div className="text-4xl mb-4">{value.icon}</div>
                <h4 className="text-xl font-bold text-gray-900 mb-3">{value.title}</h4>
                <p className="text-gray-600">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
