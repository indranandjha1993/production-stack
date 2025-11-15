'use client';

import { useChatWidget } from '@/hooks/useChatWidget';
import FeatureGrid from '@/components/FeatureGrid';
import InterfaceButtons from '@/components/InterfaceButtons';
import OrravaAgent from '@/components/OrravaAgent';

export default function Home() {
  const { isLoaded, error, openChat } = useChatWidget();

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="text-red-500">Failed to load chat: {error}</div>
          <button 
            onClick={() => window.location.reload()} 
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-gray-50">
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-20 w-72 h-72 bg-blue-100 rounded-full mix-blend-multiply filter blur-xl opacity-40 animate-pulse"></div>
        <div className="absolute bottom-32 right-40 w-64 h-64 bg-purple-100 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse"></div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 min-h-screen max-w-7xl mx-auto px-6">
        <div className="flex flex-col lg:flex-row min-h-screen">
          
          {/* Hero Section */}
          <div className="flex-1 flex items-center justify-center py-16">
            <div className="text-center max-w-2xl space-y-8">
              
              {/* Logo */}
              <div className="space-y-6">
                <h1 className="text-6xl lg:text-7xl font-light text-gray-900 tracking-tight">
                  Orrava
                </h1>
                <div className="w-16 h-0.5 bg-gradient-to-r from-blue-400 to-purple-400 mx-auto rounded-full"></div>
              </div>

              {/* Animated Orrava Agent */}
              <OrravaAgent />

              {/* Subtitle */}
              <div className="space-y-4">
                <p className="text-2xl text-gray-600 font-light">
                  AI Agents Across the Universe
                </p>
                <p className="text-lg text-gray-500 max-w-lg mx-auto">
                  Experience next-generation conversational AI with voice, vision, and infinite possibilities
                </p>
              </div>

              {/* Features */}
              <FeatureGrid />
            </div>
          </div>

          {/* Interface Section */}
          <div className="flex-1 flex items-center justify-center py-16">
            <div className="w-full max-w-lg space-y-12">
              
              {/* Header */}
              <div className="text-center space-y-4">
                <h2 className="text-3xl font-light text-gray-900">
                  Agent Interfaces
                </h2>
                <p className="text-gray-500">Available communication channels</p>
              </div>

              {/* Interface Buttons */}
              <InterfaceButtons onChatOpen={openChat} />

              {/* Primary CTA */}
              <div className="text-center">
                <button 
                  onClick={openChat}
                  disabled={!isLoaded}
                  className="inline-flex items-center space-x-3 px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-500 text-white font-medium rounded-2xl hover:from-blue-600 hover:to-purple-600 hover:shadow-lg transform hover:scale-105 transition-all duration-300 disabled:opacity-50"
                >
                  <span>{isLoaded ? 'Launch Chat' : 'Loading...'}</span>
                  <span className="text-lg">✨</span>
                </button>
              </div>

              {/* Status */}
              <div className="flex justify-center space-x-8 text-xs text-gray-400">
                <div className="flex items-center space-x-2">
                  <div className="w-1.5 h-1.5 bg-green-400 rounded-full"></div>
                  <span>Online</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-1.5 h-1.5 bg-blue-400 rounded-full"></div>
                  <span>24/7</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-1.5 h-1.5 bg-purple-400 rounded-full"></div>
                  <span>Global</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
