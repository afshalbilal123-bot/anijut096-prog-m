import React from 'react';
import { MessageSquare } from 'lucide-react';
import { getWhatsAppUrl } from '../../lib/formatters.ts';

interface WhatsAppButtonProps {
  phone: string;
  message?: string;
  label?: string;
  size?: 'sm' | 'md' | 'icon';
  variant?: 'solid' | 'outline';
  className?: string;
}

export const WhatsAppButton: React.FC<WhatsAppButtonProps> = ({
  phone,
  message = 'Assalam-o-Alaikum! Greetings from Safir Travel & Tours.',
  label = 'WhatsApp',
  size = 'sm',
  variant = 'solid',
  className = ''
}) => {
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const url = getWhatsAppUrl(phone, message);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  if (!phone) return null;

  if (size === 'icon') {
    return (
      <button
        onClick={handleClick}
        title="Send WhatsApp Message"
        className={`p-1.5 rounded-lg text-emerald-700 bg-emerald-50 hover:bg-emerald-100 transition-colors border border-emerald-200 ${className}`}
      >
        <MessageSquare className="w-4 h-4 text-emerald-600" />
      </button>
    );
  }

  const baseStyle =
    variant === 'solid'
      ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
      : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300';

  const sizeStyle = size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-1.5 text-sm';

  return (
    <button
      onClick={handleClick}
      className={`inline-flex items-center gap-1.5 font-medium rounded-lg transition-all ${baseStyle} ${sizeStyle} ${className}`}
    >
      <MessageSquare className="w-3.5 h-3.5" />
      <span>{label}</span>
    </button>
  );
};
