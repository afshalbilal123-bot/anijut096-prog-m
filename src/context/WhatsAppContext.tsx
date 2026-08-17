import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Booking, Customer } from '../types/index.ts';

export type QuickMessageTemplateKey =
  | 'general_inquiry'
  | 'booking_confirmation'
  | 'payment_reminder'
  | 'invoice'
  | 'receipt'
  | 'voucher'
  | 'travel_reminder'
  | 'custom';

export interface WhatsAppContextData {
  isOpen: boolean;
  recipientMode: 'agency' | 'customer';
  targetPhone: string;
  recipientName: string;
  selectedTemplate: QuickMessageTemplateKey;
  messageText: string;
  activeCustomer: Customer | null;
  activeBooking: Booking | null;
  openWidget: (options?: {
    phone?: string;
    name?: string;
    customer?: Customer | null;
    booking?: Booking | null;
    template?: QuickMessageTemplateKey;
    message?: string;
    mode?: 'agency' | 'customer';
  }) => void;
  closeWidget: () => void;
  toggleWidget: () => void;
  setRecipientMode: (mode: 'agency' | 'customer') => void;
  setTargetPhone: (phone: string) => void;
  setRecipientName: (name: string) => void;
  setSelectedTemplate: (template: QuickMessageTemplateKey) => void;
  setMessageText: (text: string) => void;
  setActiveCustomer: (customer: Customer | null) => void;
  setActiveBooking: (booking: Booking | null) => void;
}

const WhatsAppContext = createContext<WhatsAppContextData | undefined>(undefined);

export const WhatsAppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [recipientMode, setRecipientMode] = useState<'agency' | 'customer'>('agency');
  const [targetPhone, setTargetPhone] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<QuickMessageTemplateKey>('general_inquiry');
  const [messageText, setMessageText] = useState('');
  const [activeCustomer, setActiveCustomer] = useState<Customer | null>(null);
  const [activeBooking, setActiveBooking] = useState<Booking | null>(null);

  const openWidget = (options?: {
    phone?: string;
    name?: string;
    customer?: Customer | null;
    booking?: Booking | null;
    template?: QuickMessageTemplateKey;
    message?: string;
    mode?: 'agency' | 'customer';
  }) => {
    if (options?.customer) {
      setActiveCustomer(options.customer);
      setTargetPhone(options.customer.whatsapp || options.customer.phone || '');
      setRecipientName(options.customer.fullName || '');
      setRecipientMode('customer');
    }
    if (options?.booking) {
      setActiveBooking(options.booking);
      if (!options?.customer) {
        setTargetPhone(options.booking.customerPhone || '');
        setRecipientName(options.booking.customerName || '');
      }
      setRecipientMode('customer');
    }
    if (options?.phone !== undefined) {
      setTargetPhone(options.phone);
    }
    if (options?.name !== undefined) {
      setRecipientName(options.name);
    }
    if (options?.mode) {
      setRecipientMode(options.mode);
    } else if (options?.phone || options?.customer || options?.booking) {
      setRecipientMode('customer');
    }
    if (options?.template) {
      setSelectedTemplate(options.template);
    }
    if (options?.message) {
      setMessageText(options.message);
    }
    setIsOpen(true);
  };

  const closeWidget = () => {
    setIsOpen(false);
  };

  const toggleWidget = () => {
    setIsOpen((prev) => !prev);
  };

  return (
    <WhatsAppContext.Provider
      value={{
        isOpen,
        recipientMode,
        targetPhone,
        recipientName,
        selectedTemplate,
        messageText,
        activeCustomer,
        activeBooking,
        openWidget,
        closeWidget,
        toggleWidget,
        setRecipientMode,
        setTargetPhone,
        setRecipientName,
        setSelectedTemplate,
        setMessageText,
        setActiveCustomer,
        setActiveBooking
      }}
    >
      {children}
    </WhatsAppContext.Provider>
  );
};

export const useWhatsApp = (): WhatsAppContextData => {
  const context = useContext(WhatsAppContext);
  if (!context) {
    throw new Error('useWhatsApp must be used within a WhatsAppProvider');
  }
  return context;
};
