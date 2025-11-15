import { useVapi } from '@/hooks/useVapi';

interface InterfaceButtonProps {
  icon: string;
  label: string;
  onClick?: () => void;
  href?: string;
  disabled?: boolean;
  variant?: 'default' | 'disconnect';
}

function InterfaceButton({ icon, label, onClick, href, disabled, variant = 'default' }: InterfaceButtonProps) {
  const baseClassName = "backdrop-blur-sm border rounded-full px-4 py-2 hover:scale-105 transition-all";
  const variantClassName = variant === 'disconnect' 
    ? "bg-red-100/80 border-red-200/50 hover:bg-red-200/80 text-red-700"
    : "bg-white/60 border-gray-200/50 hover:bg-white/80";
  
  const className = `${baseClassName} ${variantClassName} ${
    disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
  }`;
  
  const content = (
    <div className="flex items-center space-x-2">
      <span className="text-lg">{icon}</span>
      <span className={`text-sm font-medium ${variant === 'disconnect' ? 'text-red-700' : 'text-gray-700'}`}>
        {label}
      </span>
    </div>
  );

  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
        {content}
      </a>
    );
  }

  return (
    <button onClick={disabled ? undefined : onClick} className={className} disabled={disabled}>
      {content}
    </button>
  );
}

export default function InterfaceButtons({ onChatOpen }: { onChatOpen: () => void }) {
  const telegramBot = process.env.NEXT_PUBLIC_TELEGRAM_BOT || 'orrava_bot';
  const { startCall, endCall, isConnecting, isConnected } = useVapi();
  
  const handleVoiceCall = async () => {
    if (isConnected) {
      endCall();
    } else {
      // Scroll to agent first
      if (typeof window !== 'undefined' && (window as any).scrollToAgent) {
        (window as any).scrollToAgent();
      }
      await startCall();
    }
  };

  const getVoiceCallProps = () => {
    if (isConnecting) {
      return {
        icon: '⟳',
        label: 'Connecting...',
        disabled: true,
        variant: 'default' as const
      };
    }
    if (isConnected) {
      return {
        icon: '📞',
        label: 'Disconnect',
        disabled: false,
        variant: 'disconnect' as const
      };
    }
    return {
      icon: '📞',
      label: 'Voice Call',
      disabled: false,
      variant: 'default' as const
    };
  };

  const voiceCallProps = getVoiceCallProps();
  
  return (
    <div className="space-y-4">
      <div className="flex justify-center space-x-3">
        <InterfaceButton icon="💬" label="Web Chat" onClick={onChatOpen} />
        <InterfaceButton icon="📱" label="WhatsApp" />
      </div>
      <div className="flex justify-center space-x-3">
        <InterfaceButton icon="✈️" label="Telegram" href={`https://t.me/${telegramBot}`} />
        <InterfaceButton 
          icon={voiceCallProps.icon}
          label={voiceCallProps.label}
          onClick={handleVoiceCall}
          disabled={voiceCallProps.disabled}
          variant={voiceCallProps.variant}
        />
      </div>
      <div className="flex justify-center space-x-3">
        <InterfaceButton icon="📧" label="Email" />
        <InterfaceButton icon="🔗" label="API" />
      </div>
    </div>
  );
}
