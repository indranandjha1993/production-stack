export const APP_CONFIG = {
  name: 'Orrava',
  tagline: 'AI Agents Reimagined',
  description: 'Build conversational AI agents that work seamlessly across web, WhatsApp, Telegram, and phone.',
  version: '1.0.0'
}

export const NAVIGATION_ITEMS = [
  { id: 'features', label: 'Features' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' }
]

export const FEATURES = [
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
    title: 'Easy Integration',
    description: 'Simple API integration with comprehensive documentation and SDK support.',
    color: 'bg-pink-50 text-pink-600'
  }
]

export const PRICING_PLANS = [
  {
    name: 'Starter',
    price: 29,
    features: ['Up to 1,000 conversations/month', 'Basic AI responses', 'Web chat widget', 'Email support'],
    popular: false
  },
  {
    name: 'Professional',
    price: 99,
    features: ['Up to 10,000 conversations/month', 'Advanced AI with context', 'Multi-platform support', 'Priority support', 'Analytics dashboard'],
    popular: true
  },
  {
    name: 'Enterprise',
    price: 299,
    features: ['Unlimited conversations', 'Custom AI training', 'White-label solution', 'Dedicated support', 'Advanced integrations'],
    popular: false
  }
]
