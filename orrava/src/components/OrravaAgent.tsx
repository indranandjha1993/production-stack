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
      {/* Advanced Unity-Style Robot */}
      <div 
        onClick={handleAgentClick}
        className="relative cursor-pointer group"
      >
        {/* Outer Energy Field */}
<div className={`absolute rounded-full transition-all duration-500 ${
  state === 'speaking' ? 'bg-cyan-400 animate-pulse opacity-75' :
  state === 'listening' ? 'bg-green-400 animate-pulse opacity-50' :
  state === 'connecting' ? 'bg-yellow-400 animate-pulse opacity-60' :
  state === 'error' ? 'bg-red-500 opacity-40' :
  'bg-blue-400 opacity-30 group-hover:opacity-50'
}`} style={{ 
  width: '200px', 
  height: '200px', 
  top: '50%', 
  left: '50%', 
  transform: state === 'speaking' 
    ? 'translate(-50%, -50%) scale(1.05)' 
    : state === 'connecting'
    ? 'translate(-50%, -50%) scale(1.02)'
    : 'translate(-50%, -50%) scale(1)',
  transition: 'all 0.8s ease-in-out'
}}></div>

        {/* Unity-Inspired Robot Character */}
        <div className={`relative transition-all duration-300 ${
          isConnected ? 'scale-110' : 'group-hover:scale-105'
        }`}>
          <svg width="160" height="180" viewBox="0 0 160 180" className="drop-shadow-2xl">
            
            {/* Robot Head - Metallic Design */}
            <g className={state === 'speaking' ? 'animate-pulse' : state === 'connecting' ? 'animate-pulse' : ''} 
               style={{
                 transform: state === 'speaking' ? 'translateY(-2px)' : 'translateY(0)',
                 transition: 'transform 0.3s ease-in-out'
               }}>
              {/* Head Base */}
              <rect 
                x="50" y="20" width="60" height="50" rx="8" 
                fill="url(#robotHeadGradient)" 
                stroke="url(#metalBorder)" 
                strokeWidth="2"
              />
              
              {/* Head Top Panel */}
              <rect x="55" y="15" width="50" height="8" rx="4" fill="url(#panelGradient)" />
              
              {/* Antenna */}
              <rect x="78" y="10" width="4" height="8" fill="url(#antennaGradient)" />
              <circle cx="80" cy="8" r="3" fill="#00ff88" className={state === 'listening' ? 'animate-pulse' : ''} />
            </g>

            {/* Advanced Eyes System */}
            <g>
              {/* Eye Sockets */}
              <rect x="60" y="35" width="12" height="8" rx="4" fill="url(#eyeSocketGradient)" />
              <rect x="88" y="35" width="12" height="8" rx="4" fill="url(#eyeSocketGradient)" />
              
              {/* Eye Pupils - Animated */}
              <circle 
                cx="66" cy="39" r="3" 
                fill={state === 'error' ? '#ff4444' : '#00aaff'}
                className={state === 'listening' ? 'animate-pulse' : ''}
              />
              <circle 
                cx="94" cy="39" r="3" 
                fill={state === 'error' ? '#ff4444' : '#00aaff'}
                className={state === 'listening' ? 'animate-pulse' : ''}
              />
              
              {/* Eye Highlights */}
              <circle cx="67" cy="38" r="1" fill="white" opacity="0.8" />
              <circle cx="95" cy="38" r="1" fill="white" opacity="0.8" />
            </g>

            {/* Advanced Mouth System */}
            <g>
              {/* Mouth Base */}
              <rect x="70" y="50" width="20" height="8" rx="4" fill="url(#mouthGradient)" />
              
              {/* Speaking Animation */}
              {state === 'speaking' && (
                <>
                  <rect x="72" y="52" width="16" height="4" rx="2" fill="#ff6600" className="animate-pulse" />
                  <rect x="74" y="53" width="12" height="2" rx="1" fill="#ffaa00" className="animate-pulse" />
                </>
              )}
              
              {/* Listening Mode */}
              {state === 'listening' && (
                <rect x="75" y="53" width="10" height="2" rx="1" fill="#00ff88" className="animate-pulse" />
              )}
            </g>

            {/* Robot Body */}
            <g className={state === 'listening' ? 'animate-pulse' : ''}>
              {/* Main Torso */}
              <rect x="45" y="75" width="70" height="60" rx="12" fill="url(#robotBodyGradient)" stroke="url(#metalBorder)" strokeWidth="2" />
              
              {/* Chest Panel */}
              <rect x="55" y="85" width="50" height="30" rx="6" fill="url(#chestPanelGradient)" />
              
              {/* Chest Light */}
              <circle cx="80" cy="100" r="4" fill={state === 'listening' ? '#00ff88' : state === 'speaking' ? '#ff6600' : '#3b82f6'} 
                      className={isConnected ? 'animate-pulse' : ''} />
              
              {/* Side Vents */}
              <rect x="50" y="90" width="3" height="20" rx="1.5" fill="url(#ventGradient)" />
              <rect x="107" y="90" width="3" height="20" rx="1.5" fill="url(#ventGradient)" />
            </g>

            {/* Advanced Arms System */}
            <g className={state === 'speaking' ? 'animate-bounce' : ''}>
              {/* Left Arm */}
              <g transform={state === 'speaking' ? 'rotate(-15 35 85)' : state === 'listening' ? 'rotate(10 35 85)' : ''}>
                <rect x="25" y="80" width="15" height="25" rx="7" fill="url(#armGradient)" stroke="url(#metalBorder)" strokeWidth="1" />
                <circle cx="32" cy="87" r="3" fill="url(#jointGradient)" />
                <rect x="20" y="105" width="12" height="20" rx="6" fill="url(#armGradient)" />
                <circle cx="26" cy="125" r="4" fill="url(#handGradient)" />
              </g>
              
              {/* Right Arm */}
              <g transform={state === 'speaking' ? 'rotate(15 125 85)' : state === 'listening' ? 'rotate(-10 125 85)' : ''}>
                <rect x="120" y="80" width="15" height="25" rx="7" fill="url(#armGradient)" stroke="url(#metalBorder)" strokeWidth="1" />
                <circle cx="127" cy="87" r="3" fill="url(#jointGradient)" />
                <rect x="128" y="105" width="12" height="20" rx="6" fill="url(#armGradient)" />
                <circle cx="134" cy="125" r="4" fill="url(#handGradient)" />
              </g>
            </g>

            {/* Robot Legs */}
            <g>
              <rect x="60" y="135" width="12" height="25" rx="6" fill="url(#legGradient)" />
              <rect x="88" y="135" width="12" height="25" rx="6" fill="url(#legGradient)" />
              <rect x="58" y="160" width="16" height="8" rx="4" fill="url(#footGradient)" />
              <rect x="86" y="160" width="16" height="8" rx="4" fill="url(#footGradient)" />
            </g>

            {/* Voice Visualization */}
            {state === 'speaking' && (
              <g className="animate-pulse">
                <path d="M 15 45 Q 25 35 15 55" stroke="#00ffff" strokeWidth="3" fill="none" opacity="0.8" />
                <path d="M 145 45 Q 135 35 145 55" stroke="#00ffff" strokeWidth="3" fill="none" opacity="0.8" />
                <path d="M 10 45 Q 20 30 10 60" stroke="#00aaff" strokeWidth="2" fill="none" opacity="0.6" />
                <path d="M 150 45 Q 140 30 150 60" stroke="#00aaff" strokeWidth="2" fill="none" opacity="0.6" />
              </g>
            )}

            {/* Listening Particles */}
            {state === 'listening' && (
              <g>
                <circle cx="30" cy="40" r="2" fill="#00ff88" opacity="0.7" className="animate-bounce" />
                <circle cx="130" cy="45" r="1.5" fill="#00ff88" opacity="0.5" className="animate-bounce" style={{animationDelay: '0.3s'}} />
                <circle cx="25" cy="60" r="1" fill="#00ff88" opacity="0.6" className="animate-bounce" style={{animationDelay: '0.6s'}} />
                <circle cx="135" cy="65" r="1.5" fill="#00ff88" opacity="0.4" className="animate-bounce" style={{animationDelay: '0.9s'}} />
              </g>
            )}

            {/* Connecting Animation */}
            {state === 'connecting' && (
              <>
                <circle cx="80" cy="45" r="40" fill="none" stroke="#fbbf24" strokeWidth="2" strokeDasharray="20 10" className="animate-spin" opacity="0.7" />
                <circle cx="80" cy="45" r="50" fill="none" stroke="#f59e0b" strokeWidth="1" strokeDasharray="15 15" className="animate-spin" style={{animationDirection: 'reverse'}} opacity="0.4" />
              </>
            )}

            {/* Error State */}
            {state === 'error' && (
              <g>
                <path d="M 60 35 L 70 45 M 70 35 L 60 45" stroke="#ff4444" strokeWidth="3" fill="none" />
                <path d="M 90 35 L 100 45 M 100 35 L 90 45" stroke="#ff4444" strokeWidth="3" fill="none" />
              </g>
            )}

            {/* Enhanced Gradients */}
            <defs>
              <linearGradient id="robotHeadGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#e2e8f0" />
                <stop offset="30%" stopColor="#cbd5e1" />
                <stop offset="70%" stopColor="#94a3b8" />
                <stop offset="100%" stopColor="#64748b" />
              </linearGradient>
              
              <linearGradient id="robotBodyGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f1f5f9" />
                <stop offset="50%" stopColor="#e2e8f0" />
                <stop offset="100%" stopColor="#cbd5e1" />
              </linearGradient>
              
              <linearGradient id="metalBorder" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f8fafc" />
                <stop offset="100%" stopColor="#475569" />
              </linearGradient>
              
              <linearGradient id="panelGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#1e40af" />
              </linearGradient>
              
              <linearGradient id="chestPanelGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#1e293b" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>
              
              <linearGradient id="antennaGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fbbf24" />
                <stop offset="100%" stopColor="#f59e0b" />
              </linearGradient>
              
              <radialGradient id="eyeSocketGradient" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#1e293b" />
                <stop offset="100%" stopColor="#0f172a" />
              </radialGradient>
              
              <linearGradient id="mouthGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#374151" />
                <stop offset="100%" stopColor="#1f2937" />
              </linearGradient>
              
              <linearGradient id="armGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#cbd5e1" />
                <stop offset="100%" stopColor="#94a3b8" />
              </linearGradient>
              
              <linearGradient id="legGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#94a3b8" />
                <stop offset="100%" stopColor="#64748b" />
              </linearGradient>
              
              <radialGradient id="jointGradient" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#f1f5f9" />
                <stop offset="100%" stopColor="#64748b" />
              </radialGradient>
              
              <radialGradient id="handGradient" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#1e40af" />
              </radialGradient>
              
              <radialGradient id="footGradient" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#475569" />
                <stop offset="100%" stopColor="#334155" />
              </radialGradient>
              <linearGradient id="ventGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#0f172a" />
                <stop offset="100%" stopColor="#1e293b" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>

      {/* Status Display */}
      <div className="text-center">
        <div className={`text-lg font-semibold transition-colors duration-300 ${
          state === 'error' ? 'text-red-500' :
          state === 'connecting' ? 'text-yellow-600' :
          isConnected ? 'text-green-600' : 'text-gray-600'
        }`}>
          {getStatusText()}
        </div>
        
        {isConnected && (
          <div className="text-sm text-gray-500 mt-1 flex items-center justify-center space-x-2">
            <div className={`w-2 h-2 rounded-full ${isSpeaking ? 'bg-cyan-400 animate-pulse' : 'bg-green-400'}`}></div>
            <span>Voice conversation active</span>
          </div>
        )}
      </div>

      {/* Enhanced Transcript */}
      {isConnected && transcript.length > 0 && (
        <div className="w-full max-w-lg bg-white/95 backdrop-blur-md rounded-2xl p-5 shadow-xl border border-gray-200/50">
          <div className="max-h-40 overflow-y-auto space-y-3">
            {transcript.slice(-4).map((msg, i) => (
              <div key={i} className={`animate-in slide-in-from-left-2 ${
                msg.role === 'user' ? 'text-right' : 'text-left'
              }`}>
                <div className={`inline-block max-w-[85%] px-4 py-2 rounded-2xl text-sm ${
                  msg.role === 'user' 
                    ? 'bg-blue-500 text-white rounded-br-md' 
                    : 'bg-gray-100 text-gray-800 rounded-bl-md'
                }`}>
                  <div className="text-xs opacity-70 mb-1">
                    {msg.role === 'user' ? 'You' : 'Orrava'}
                  </div>
                  {msg.text}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 max-w-sm text-center">
          <div className="text-red-600 font-medium mb-2">Connection Error</div>
          <div className="text-sm text-red-500 mb-3">{error}</div>
          <button 
            onClick={() => window.location.reload()} 
            className="text-sm bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors"
          >
            Retry Connection
          </button>
        </div>
      )}
    </div>
  );
}
