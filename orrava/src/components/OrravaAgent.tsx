import { useVapi } from '@/hooks/useVapi';
import { useRef } from 'react';

export default function OrravaAgent() {
  const { startCall, endCall, isConnected, isSpeaking, transcript, error, isConnecting } = useVapi();
  const agentRef = useRef<HTMLDivElement>(null);

  const handleAgentClick = () => {
    if (!isConnected && !isConnecting) {
      startCall();
    } else if (isConnected) {
      endCall();
    }
  };

  const scrollToAgent = () => {
    agentRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  // Expose scroll function globally for voice call button
  if (typeof window !== 'undefined') {
    (window as any).scrollToAgent = scrollToAgent;
  }

  const getAgentState = () => {
    if (error) return 'error';
    if (isConnecting) return 'connecting';
    if (isSpeaking) return 'speaking';
    if (isConnected) return 'listening';
    return 'idle';
  };

  const getStatusText = () => {
    if (error) return 'Connection Error';
    if (isConnecting) return 'Connecting...';
    if (isSpeaking) return 'Speaking...';
    if (isConnected) return 'Listening...';
    return 'Click to Talk';
  };

  const state = getAgentState();

  return (
    <div ref={agentRef} className="flex flex-col items-center space-y-6">
      {/* Animated SVG Agent */}
      <div 
        onClick={handleAgentClick}
        className="relative cursor-pointer group"
      >
        {/* Outer Glow Ring */}
        <div className={`absolute inset-0 rounded-full transition-all duration-500 ${
          state === 'speaking' ? 'bg-red-400 animate-ping opacity-75' :
          state === 'listening' ? 'bg-green-400 animate-pulse opacity-50' :
          state === 'connecting' ? 'bg-yellow-400 animate-spin opacity-60' :
          state === 'error' ? 'bg-red-500 opacity-40' :
          'bg-blue-400 opacity-30 group-hover:opacity-50'
        }`} style={{ width: '140px', height: '140px', margin: '-20px' }}></div>

        {/* SVG Agent Avatar */}
        <div className={`relative transition-all duration-300 ${
          isConnected ? 'scale-110' : 'group-hover:scale-105'
        }`}>
          <svg width="100" height="120" viewBox="0 0 100 120" className="drop-shadow-xl">
            {/* Head */}
            <circle 
              cx="50" 
              cy="35" 
              r="25" 
              fill="url(#headGradient)"
              className={`transition-all duration-300 ${
                state === 'speaking' ? 'animate-bounce' : 
                state === 'connecting' ? 'animate-pulse' : ''
              }`}
            />
            
            {/* Face */}
            <text 
              x="50" 
              y="42" 
              textAnchor="middle" 
              className="text-xl font-bold fill-white"
            >
              O
            </text>

            {/* Eyes */}
            <circle cx="42" cy="30" r="2" fill="white" opacity="0.8" />
            <circle cx="58" cy="30" r="2" fill="white" opacity="0.8" />

            {/* Mouth - changes based on state */}
            {state === 'speaking' && (
              <ellipse cx="50" cy="40" rx="4" ry="2" fill="white" opacity="0.6" className="animate-pulse" />
            )}

            {/* Body */}
            <rect 
              x="35" 
              y="60" 
              width="30" 
              height="50" 
              rx="15" 
              fill="url(#bodyGradient)"
              className={state === 'listening' ? 'animate-pulse' : ''}
            />

            {/* Arms */}
            <rect x="20" y="70" width="15" height="8" rx="4" fill="url(#bodyGradient)" />
            <rect x="65" y="70" width="15" height="8" rx="4" fill="url(#bodyGradient)" />

            {/* Voice Waves - only show when speaking */}
            {state === 'speaking' && (
              <g className="animate-pulse">
                <path d="M 15 35 Q 20 30 15 40" stroke="#ef4444" strokeWidth="2" fill="none" opacity="0.6" />
                <path d="M 85 35 Q 80 30 85 40" stroke="#ef4444" strokeWidth="2" fill="none" opacity="0.6" />
                <path d="M 10 35 Q 15 25 10 45" stroke="#ef4444" strokeWidth="1.5" fill="none" opacity="0.4" />
                <path d="M 90 35 Q 85 25 90 45" stroke="#ef4444" strokeWidth="1.5" fill="none" opacity="0.4" />
              </g>
            )}

            {/* Connecting Spinner */}
            {state === 'connecting' && (
              <circle 
                cx="50" 
                cy="35" 
                r="30" 
                fill="none" 
                stroke="#fbbf24" 
                strokeWidth="2" 
                strokeDasharray="10 5"
                className="animate-spin"
                opacity="0.6"
              />
            )}

            {/* Gradients */}
            <defs>
              <linearGradient id="headGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="50%" stopColor="#8b5cf6" />
                <stop offset="100%" stopColor="#4f46e5" />
              </linearGradient>
              <linearGradient id="bodyGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#6b7280" />
                <stop offset="100%" stopColor="#9ca3af" />
              </linearGradient>
            </defs>
          </svg>

          {/* Status Indicator */}
          <div className={`absolute -top-2 -right-2 w-6 h-6 rounded-full border-2 border-white flex items-center justify-center text-xs transition-all duration-300 ${
            state === 'error' ? 'bg-red-500' : 
            state === 'connecting' ? 'bg-yellow-400 animate-pulse' :
            state === 'speaking' ? 'bg-red-400 animate-pulse' :
            state === 'listening' ? 'bg-green-400' : 
            'bg-gray-400'
          }`}>
            {state === 'error' ? '!' : 
             state === 'connecting' ? '⟳' :
             state === 'speaking' ? '🔊' :
             state === 'listening' ? '👂' : '💤'}
          </div>
        </div>
      </div>

      {/* Agent Status */}
      <div className="text-center">
        <div className={`text-sm font-medium transition-colors duration-300 ${
          state === 'error' ? 'text-red-500' :
          state === 'connecting' ? 'text-yellow-600' :
          isConnected ? 'text-green-600' : 'text-gray-600'
        }`}>
          {getStatusText()}
        </div>
        
        {isConnected && (
          <div className="text-xs text-gray-500 mt-1">
            Voice conversation active
          </div>
        )}
      </div>

      {/* Live Transcript */}
      {isConnected && transcript.length > 0 && (
        <div className="w-full max-w-md bg-white/90 backdrop-blur-sm rounded-xl p-4 shadow-lg border border-gray-200 animate-in slide-in-from-bottom-4">
          <div className="max-h-32 overflow-y-auto space-y-2">
            {transcript.slice(-3).map((msg, i) => (
              <div key={i} className={`text-sm animate-in slide-in-from-left-2 ${
                msg.role === 'user' ? 'text-blue-600 font-medium' : 'text-gray-700'
              }`} style={{ animationDelay: `${i * 100}ms` }}>
                <span className="text-xs text-gray-500">
                  {msg.role === 'user' ? 'You: ' : 'Orrava: '}
                </span>
                {msg.text}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="text-center animate-in slide-in-from-bottom-2">
          <div className="text-xs text-red-500 mb-2">{error}</div>
          <button 
            onClick={() => window.location.reload()} 
            className="text-xs text-red-600 hover:text-red-800 underline transition-colors"
          >
            Retry Connection
          </button>
        </div>
      )}
    </div>
  );
}
