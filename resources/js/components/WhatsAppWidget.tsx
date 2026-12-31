import React, { useState, useEffect } from 'react';

interface WhatsAppWidgetProps {
  phone: string;
  message?: string;
  position?: 'left' | 'right';
  showOnMobile?: boolean;
  showOnDesktop?: boolean;
  enabled?: boolean;
  color?: string;
}

const createWhatsAppUrl = (phone: string, message: string) => {
  const cleanPhone = phone.replace(/\D/g, '');
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
};

export default function WhatsAppWidget({
  phone,
  message = 'Hello! I need help with...',
  position = 'right',
  showOnMobile = true,
  showOnDesktop = true,
  enabled = false,
  color = '#25D366'
}: WhatsAppWidgetProps) {
  const [isMobile, setIsMobile] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [userMessage, setUserMessage] = useState('');
  const [hasAnimated, setHasAnimated] = useState(false);

  useEffect(() => {
    const checkDevice = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    checkDevice();
    window.addEventListener('resize', checkDevice);

    if (enabled) {
      setHasAnimated(true);
    }

    return () => {
      window.removeEventListener('resize', checkDevice);
    };
  }, [enabled]);

  useEffect(() => {
    if (!enabled || !phone) {
      setIsVisible(false);
      return;
    }

    const shouldShow = (isMobile && showOnMobile) || (!isMobile && showOnDesktop);
    setIsVisible(shouldShow);
  }, [enabled, phone, isMobile, showOnMobile, showOnDesktop]);

  const handleSendMessage = () => {
    if (!phone) return;
    const finalMessage = userMessage.trim() || message;
    const whatsappUrl = createWhatsAppUrl(phone, finalMessage);
    window.open(whatsappUrl, '_blank');
    setShowChat(false);
    setUserMessage('');
  };

  if (!isVisible) return null;

  return (
    <div
      className={`fixed bottom-4 sm:bottom-6 z-[9999] transition-all duration-500 ${position === 'left' ? 'left-4 sm:left-6' : 'right-4 sm:right-6'
        } ${hasAnimated ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}
    >
      {/* Mini Chat Interface */}
      {showChat && (
        <div
          className={`absolute bottom-16 sm:bottom-20 ${position === 'left' ? 'left-0' : 'right-0'
            } bg-white rounded-2xl shadow-2xl border border-gray-100 w-[calc(100vw-2rem)] sm:w-80 max-w-sm overflow-hidden transform transition-all duration-300 animate-in fade-in slide-in-from-bottom-5`}
        >
          {/* Chat Header */}
          <div style={{ backgroundColor: color }} className="text-white p-3 sm:p-4 flex items-center justify-between shadow-lg relative z-10">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-white rounded-full flex items-center justify-center shadow-md">
                <svg className="w-5 h-5 sm:w-6 sm:h-6" style={{ fill: color }} viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.465 3.488" />
                </svg>
              </div>
              <div>
                <h4 className="text-sm sm:text-base font-semibold leading-none">WhatsApp Chat</h4>
                <p className="text-[10px] sm:text-xs text-white/90 mt-1">Typically replies instantly</p>
              </div>
            </div>
            <button
              onClick={() => setShowChat(false)}
              className="text-white hover:bg-white/25 rounded-full p-2 transition-colors"
            >
              <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Chat Body */}
          <div className="p-4 sm:p-6 bg-[#e5ddd5] max-h-[300px] sm:max-h-60 overflow-y-auto" style={{ backgroundImage: 'url("https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png")' }}>
            <div className="bg-white rounded-2xl rounded-tl-none p-4 shadow-sm border border-gray-100 max-w-[90%] transform transition-all duration-300">
              <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-line">{message}</p>
              <div className="text-[10px] text-gray-400 mt-2 flex justify-end items-center gap-1">
                Just now
                <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            </div>
          </div>

          {/* Chat Input */}
          <div className="p-3 bg-gray-50 border-t border-gray-100">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={userMessage}
                onChange={(e) => setUserMessage(e.target.value)}
                placeholder="Type your message..."
                className="flex-1 bg-white border border-gray-200 rounded-full px-3 sm:px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300 transition-all shadow-inner"
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              />
              <button
                onClick={handleSendMessage}
                style={{ backgroundColor: color }}
                className="cursor-pointer text-white rounded-full w-9 h-9 sm:w-11 sm:h-11 flex items-center justify-center transition-all hover:brightness-110 active:scale-90 shadow-md flex-shrink-0"
              >
                <svg className="w-5 h-5 sm:w-6 sm:h-6 translate-x-0.5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* WhatsApp Button */}
      <div className="relative group">
        <button
          onClick={() => setShowChat(!showChat)}
          style={{ backgroundColor: color }}
          className={`cursor-pointer text-white rounded-full p-3 sm:p-4 shadow-2xl transition-all duration-300 transform hover:scale-110 active:scale-90 flex items-center justify-center relative z-10`}
          aria-label="Contact us on WhatsApp"
        >
          <svg className="w-6 h-6 sm:w-8 sm:h-8 fill-current" viewBox="0 0 24 24">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.465 3.488" />
          </svg>
        </button>
        {/* Animated Rings */}
        <div style={{ backgroundColor: color }} className="absolute inset-0 rounded-full animate-ping opacity-25 z-0"></div>
        <div style={{ backgroundColor: color }} className="absolute inset-0 rounded-full animate-pulse opacity-10 z-0 scale-150"></div>

        {/* Tooltip */}
        {!showChat && (
          <div className={`absolute bottom-full mb-4 px-3 py-1 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap ${position === 'left' ? 'left-0' : 'right-0'}`}>
            Chat with us
            <div className={`absolute top-full border-4 border-transparent border-t-gray-900 ${position === 'left' ? 'left-4' : 'right-4'}`}></div>
          </div>
        )}
      </div>
    </div>
  );
}
