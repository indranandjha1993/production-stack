import { useVapi } from '@/hooks/useVapi';
import { getEnv } from '@/lib/env';
import '@/types/window';

interface InterfaceButtonProps {
  icon: React.ReactNode;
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
      <div className="w-5 h-5">{icon}</div>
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

const ChatIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-blue-500">
    <path d="M20 2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h4l4 4 4-4h4c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z"/>
  </svg>
);

const WhatsAppIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-green-500">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.893 3.488"/>
  </svg>
);

const TelegramIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-blue-400">
    <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
  </svg>
);

const PhoneIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-green-600">
    <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/>
  </svg>
);

const ConnectingIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-yellow-500 animate-spin">
    <path d="M12 4V2A10 10 0 0 0 2 12h2a8 8 0 0 1 8-8Z"/>
  </svg>
);

const EmailIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-indigo-500">
    <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
  </svg>
);

const APIIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-purple-500">
    <path d="M9.4 16.6L4.8 12l4.6-4.6L8 6l-6 6 6 6 1.4-1.4zm5.2 0L19.2 12l-4.6-4.6L16 6l6 6-6 6-1.4-1.4z"/>
  </svg>
);

export default function InterfaceButtons({ onChatOpen }: { onChatOpen: () => void }) {
  const env = getEnv();
  const telegramBot = env.TELEGRAM_BOT || 'orrava_bot';
  const { startCall, endCall, isConnecting, isConnected } = useVapi();
  
  const handleVoiceCall = async () => {
    if (isConnected) {
      endCall();
    } else {
      // Scroll to agent first
      if (typeof window !== 'undefined' && window.scrollToAgent) {
        window.scrollToAgent();
      }
      await startCall();
    }
  };

  const getVoiceCallProps = () => {
    if (isConnecting) {
      return {
        icon: <ConnectingIcon />,
        label: 'Connecting...',
        disabled: true,
        variant: 'default' as const
      };
    }
    if (isConnected) {
      return {
        icon: <PhoneIcon />,
        label: 'Disconnect',
        disabled: false,
        variant: 'disconnect' as const
      };
    }
    return {
      icon: <PhoneIcon />,
      label: 'Voice Call',
      disabled: false,
      variant: 'default' as const
    };
  };

  const voiceCallProps = getVoiceCallProps();

  // Build URLs for optional contact methods
  const whatsappUrl = env.WHATSAPP_NUMBER
    ? `https://wa.me/${env.WHATSAPP_NUMBER.replace(/[^0-9]/g, '')}?text=Hello%20Orrava!`
    : undefined;

  const emailUrl = env.CONTACT_EMAIL
    ? `mailto:${env.CONTACT_EMAIL}?subject=Contact%20from%20Orrava%20Website`
    : undefined;

  const apiDocsUrl = env.API_DOCS_URL || undefined;

  return (
    <div className="space-y-4">
      <div className="flex justify-center space-x-3">
        <InterfaceButton icon={<ChatIcon />} label="Web Chat" onClick={onChatOpen} />
        <InterfaceButton
          icon={<WhatsAppIcon />}
          label="WhatsApp"
          href={whatsappUrl}
          disabled={!whatsappUrl}
        />
      </div>
      <div className="flex justify-center space-x-3">
        <InterfaceButton icon={<TelegramIcon />} label="Telegram" href={`https://t.me/${telegramBot}`} />
        <InterfaceButton
          icon={voiceCallProps.icon}
          label={voiceCallProps.label}
          onClick={handleVoiceCall}
          disabled={voiceCallProps.disabled}
          variant={voiceCallProps.variant}
        />
      </div>
      <div className="flex justify-center space-x-3">
        <InterfaceButton
          icon={<EmailIcon />}
          label="Email"
          href={emailUrl}
          disabled={!emailUrl}
        />
        <InterfaceButton
          icon={<APIIcon />}
          label="API"
          href={apiDocsUrl}
          disabled={!apiDocsUrl}
        />
      </div>
    </div>
  );
}
