import React, { useState, useEffect, useRef } from 'react';
import {
  MessageCircle,
  X,
  Send,
  User,
  Building2,
  Copy,
  Check,
  ExternalLink,
  ChevronDown,
  Sparkles,
  Phone,
  FileText,
  CreditCard,
  Receipt,
  Ticket,
  Calendar,
  AlertCircle,
  HelpCircle,
  Settings as SettingsIcon,
  Search,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { useWhatsApp, QuickMessageTemplateKey } from '../../context/WhatsAppContext.tsx';
import { useAuth } from '../../context/AuthContext.tsx';
import { formatPKR, formatDate, formatPakPhone, getWhatsAppUrl } from '../../lib/formatters.ts';
import { Customer, Booking } from '../../types/index.ts';
import { api } from '../../lib/api.ts';
import { useNotification } from '../../context/NotificationContext.tsx';

interface WhatsAppFloatingWidgetProps {
  onNavigateTab?: (tab: string) => void;
}

export const WhatsAppFloatingWidget: React.FC<WhatsAppFloatingWidgetProps> = ({ onNavigateTab }) => {
  const {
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
  } = useWhatsApp();

  const { settings, currentUser } = useAuth();
  const { showToast } = useNotification();

  const [copied, setCopied] = useState(false);
  const [customerSearchQuery, setCustomerSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<{ customers: Customer[]; bookings: Booking[] }>({
    customers: [],
    bookings: []
  });
  const [isSearching, setIsSearching] = useState(false);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);

  const popupRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Agency WhatsApp number from persistent settings
  const agencyWhatsApp = settings?.whatsapp || '923008456789';
  const companyName = settings?.companyName || 'Safir Travel & Tours (Pvt) Ltd';

  // Available Quick Message Templates
  const templateList: {
    key: QuickMessageTemplateKey;
    label: string;
    icon: React.ElementType;
    description: string;
  }[] = [
    {
      key: 'general_inquiry',
      label: 'General Inquiry',
      icon: HelpCircle,
      description: 'Packages, rates & services greeting'
    },
    {
      key: 'booking_confirmation',
      label: 'Booking Confirmation',
      icon: Ticket,
      description: 'Confirmed booking & travel dates'
    },
    {
      key: 'payment_reminder',
      label: 'Payment Reminder',
      icon: CreditCard,
      description: 'Pending balance & bank details'
    },
    {
      key: 'invoice',
      label: 'Invoice',
      icon: FileText,
      description: 'Billing summary & tax details'
    },
    {
      key: 'receipt',
      label: 'Receipt',
      icon: Receipt,
      description: 'Payment received acknowledgment'
    },
    {
      key: 'voucher',
      label: 'Voucher',
      icon: Calendar,
      description: 'Umrah/Hotel/Ticket travel voucher'
    },
    {
      key: 'travel_reminder',
      label: 'Travel Reminder',
      icon: Clock,
      description: 'Flight departure & airport instructions'
    }
  ];

  // Helper to generate dynamic template content based on current context
  const generateTemplateMessage = (
    templateKey: QuickMessageTemplateKey,
    mode: 'agency' | 'customer',
    custName: string,
    booking: Booking | null,
    customer: Customer | null
  ): string => {
    const name = custName || customer?.fullName || booking?.customerName || 'Valued Traveler';
    const bookingRef = booking?.bookingNumber || '';
    const service = booking?.serviceType || 'Umrah / Flight';
    const travelDate = booking?.travelDate ? formatDate(booking.travelDate) : 'Upcoming Date';
    const totalAmount = booking?.sellingPrice || 0;
    const paidAmount = booking?.paidAmount || 0;
    const balance = booking ? totalAmount - paidAmount : (customer?.outstandingBalance || 0);

    if (mode === 'agency') {
      switch (templateKey) {
        case 'general_inquiry':
          return `Assalam-o-Alaikum ${companyName} Team, I am reaching out regarding travel services and Umrah/Flight packages. Kindly share latest rates and available groups.`;
        case 'booking_confirmation':
          return `Assalam-o-Alaikum ${companyName}, I would like to inquire about my booking status ${bookingRef ? `(#${bookingRef})` : ''}.`;
        case 'payment_reminder':
        case 'receipt':
          return `Assalam-o-Alaikum ${companyName}, I have submitted a payment for my booking. Kindly confirm receipt.`;
        case 'invoice':
        case 'voucher':
        case 'travel_reminder':
        default:
          return `Assalam-o-Alaikum ${companyName}, I have an inquiry regarding travel arrangements and documentation.`;
      }
    }

    // Customer mode messages (from Agency to Customer)
    switch (templateKey) {
      case 'general_inquiry':
        return `Assalam-o-Alaikum ${name}! Thank you for choosing ${companyName}.\n\nHow can our travel consultants assist you today? We offer customized Umrah packages, international & domestic flights, Saudi hotel bookings, and fast visa processing.\n\nHelpline: ${settings?.phone || '+92 42 35789120'}\nWebsite/Portal: Available 24/7`;

      case 'booking_confirmation':
        return `Assalam-o-Alaikum ${name}!\n\nYour travel reservation with ${companyName} has been CONFIRMED.\n\n📋 Booking Ref: ${bookingRef || 'BK-2026-XXXX'}\n✈️ Service: ${service}\n📅 Travel Date: ${travelDate}\n${booking?.flightDetail ? `🛫 Flight: ${booking.flightDetail.airline} (${booking.flightDetail.pnr})\n` : ''}${booking?.umrahDetail ? `🕋 Makkah Hotel: ${booking.umrahDetail.makkahHotel}\n` : ''}💰 Total Package: ${formatPKR(totalAmount)}\n\nThank you for choosing ${companyName}. Wishing you a blessed and safe journey!`;

      case 'payment_reminder':
        return `Assalam-o-Alaikum ${name},\n\nThis is a gentle reminder from ${companyName} regarding your pending balance for booking ${bookingRef ? `#${bookingRef}` : 'reservation'}.\n\n💵 Total Package: ${formatPKR(totalAmount)}\n✅ Paid So Far: ${formatPKR(paidAmount)}\n⚠️ Balance Due: ${formatPKR(balance)}\n\nKindly arrange the payment at your earliest convenience to ensure timely visa issuance and ticket confirmation.\n\nBank details can be shared upon request. JazakAllah Khair!`;

      case 'invoice':
        return `Assalam-o-Alaikum ${name},\n\nYour official Tax & Travel Invoice from ${companyName} is ready.\n\n📄 Invoice Ref: ${bookingRef ? `INV-${bookingRef}` : 'INV-2026'}\n💼 Service: ${service}\n💳 Total Amount: ${formatPKR(totalAmount)}\n📊 Current Status: ${balance > 0 ? `Balance Due ${formatPKR(balance)}` : 'Fully Paid (Paid in Full)'}\n\nOfficial DTS License: ${settings?.dtsLicenseNumber || 'DTS-LHR-4829'}\nNTN: ${settings?.ntnNumber || '7482910-8'}\n\nPlease let us know if you require any adjustments.`;

      case 'receipt':
        return `Assalam-o-Alaikum ${name},\n\nWe have successfully received your payment at ${companyName}.\n\n🧾 Receipt for: ${bookingRef ? `Booking #${bookingRef}` : 'Travel Services'}\n💵 Amount Received: ${formatPKR(paidAmount || totalAmount)}\n${balance > 0 ? `📌 Remaining Balance: ${formatPKR(balance)}\n` : '🎉 Balance: Fully Settled (PKR 0)\n'}📅 Date: ${formatDate(new Date().toISOString())}\n\nThank you for your prompt payment!`;

      case 'voucher':
        return `Assalam-o-Alaikum ${name},\n\nYour official travel vouchers and hotel confirmation for booking ${bookingRef ? `#${bookingRef}` : ''} are issued and verified by ${companyName}.\n\n🕋 Package / Service: ${service}\n🏨 Check-in / Travel: ${travelDate}\n${booking?.umrahDetail ? `📍 Makkah Hotel: ${booking.umrahDetail.makkahHotel}\n📍 Madinah Hotel: ${booking.umrahDetail.madinahHotel}\n` : ''}\nPlease present a printed or digital copy of this voucher upon arrival. Have a blessed and memorable trip!`;

      case 'travel_reminder':
        return `Assalam-o-Alaikum ${name},\n\nImportant Travel Reminder for your upcoming journey on ${travelDate} with ${companyName}:\n\n1. Please arrive at the airport at least 4 hours before scheduled departure.\n2. Carry original passports with minimum 6 months validity.\n3. Keep printed copies of your E-Ticket, Saudi Umrah Visa, and Hotel Voucher.\n4. Baggage allowance: As per airline policy.\n\nFor any emergency airport assistance, please call our 24/7 helpline: ${settings?.phone || '+92 42 35789120'}.\nSafe travels!`;

      default:
        return `Assalam-o-Alaikum ${name}, greetings from ${companyName}. How can we assist you today?`;
    }
  };

  // Update message when template, mode, or recipient changes (unless user typed custom text)
  useEffect(() => {
    if (selectedTemplate !== 'custom') {
      const generated = generateTemplateMessage(
        selectedTemplate,
        recipientMode,
        recipientName,
        activeBooking,
        activeCustomer
      );
      setMessageText(generated);
    }
  }, [selectedTemplate, recipientMode, recipientName, activeBooking, activeCustomer, agencyWhatsApp, companyName]);

  // Handle outside click to close dropdowns
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(event.target as Node)) {
        // If clicking outside, don't necessarily close entire popup, but close search dropdown
        setShowSearchDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Search customers & bookings for quick integration
  const handleSearchCustomers = async (q: string) => {
    setCustomerSearchQuery(q);
    if (!q.trim() || q.trim().length < 2) {
      setSearchResults({ customers: [], bookings: [] });
      setShowSearchDropdown(false);
      return;
    }

    setIsSearching(true);
    setShowSearchDropdown(true);
    try {
      const results = await api.searchGlobal(q.trim());
      setSearchResults({
        customers: results.customers || [],
        bookings: results.bookings || []
      });
    } catch (err) {
      console.error('Error searching customers for WhatsApp:', err);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectCustomer = (customer: Customer) => {
    setActiveCustomer(customer);
    setRecipientName(customer.fullName);
    setTargetPhone(customer.whatsapp || customer.phone || '');
    setRecipientMode('customer');
    setShowSearchDropdown(false);
    setCustomerSearchQuery('');
    showToast('info', 'Customer Selected', `Loaded ${customer.fullName} into WhatsApp composer.`);
  };

  const handleSelectBooking = (booking: Booking) => {
    setActiveBooking(booking);
    setRecipientName(booking.customerName);
    setTargetPhone(booking.customerPhone);
    setRecipientMode('customer');
    setShowSearchDropdown(false);
    setCustomerSearchQuery('');
    showToast('info', 'Booking Loaded', `Loaded Booking #${booking.bookingNumber} (${booking.customerName}).`);
  };

  const handleCopyMessage = () => {
    if (!messageText) return;
    navigator.clipboard.writeText(messageText);
    setCopied(true);
    showToast('success', 'Copied to Clipboard', 'WhatsApp message copied to clipboard.');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleOpenWhatsApp = () => {
    const effectivePhone = recipientMode === 'agency' ? agencyWhatsApp : (targetPhone || agencyWhatsApp);
    if (!effectivePhone) {
      showToast('error', 'Phone Required', 'Please enter a valid phone number.');
      return;
    }

    const url = getWhatsAppUrl(effectivePhone, messageText);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const isSuperAdmin = currentUser?.role === 'Super Admin';

  return (
    <>
      {/* Floating Action Button */}
      <div className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-40 flex items-center select-none print:hidden">
        {/* Subtle pulsing status ring */}
        <div className="relative">
          <div className="absolute -inset-1 bg-emerald-500 rounded-full blur-xs opacity-60 animate-pulse"></div>

          <button
            onClick={toggleWidget}
            id="whatsapp-floating-trigger"
            aria-label="Open WhatsApp Support & Messaging"
            className="relative flex items-center justify-center w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-gradient-to-tr from-emerald-600 via-emerald-500 to-teal-500 text-white shadow-lg hover:shadow-emerald-500/40 hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer border-2 border-white/40 focus:outline-none focus:ring-4 focus:ring-emerald-400/40"
          >
            {isOpen ? (
              <X className="w-6 h-6 sm:w-7 sm:h-7 text-white transition-transform duration-200 rotate-0 hover:rotate-90" />
            ) : (
              <div className="relative flex items-center justify-center">
                <MessageCircle className="w-7 h-7 sm:w-8 sm:h-8 text-white fill-white/20 stroke-[2.2]" />
                {/* Active Online Indicator */}
                <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-300 border-2 border-emerald-700 rounded-full shadow-xs"></span>
              </div>
            )}
          </button>
        </div>
      </div>

      {/* Floating WhatsApp Popup Card */}
      {isOpen && (
        <div
          ref={popupRef}
          id="whatsapp-floating-popup"
          className="fixed bottom-20 right-4 sm:right-6 z-40 w-[calc(100vw-2rem)] max-w-sm sm:w-[420px] max-h-[82vh] sm:max-h-[86vh] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-200 print:hidden"
          style={{ boxShadow: '0 20px 40px -15px rgba(0, 0, 0, 0.25), 0 0 1px 1px rgba(0, 0, 0, 0.05)' }}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-emerald-700 via-teal-700 to-emerald-800 text-white p-4 shrink-0 relative">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <img
                    src={settings?.branding?.mainLogo || settings?.logoUrl || '/images/brand/logo.svg'}
                    alt="Agency Logo"
                    className="w-10 h-10 rounded-xl object-contain bg-white/10 p-1 border border-white/20 shadow-xs"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = '/images/brand/logo.svg';
                    }}
                  />
                  <span className="absolute -bottom-1 -right-1 w-3 h-3 bg-emerald-400 border-2 border-emerald-800 rounded-full"></span>
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-bold text-sm text-white tracking-tight leading-tight line-clamp-1">
                      {companyName}
                    </h3>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                  </div>
                  <p className="text-[11px] text-emerald-100/90 font-medium flex items-center gap-1 mt-0.5">
                    <span>WhatsApp Travel Desk</span>
                    <span>•</span>
                    <span className="text-emerald-200 font-mono">+{agencyWhatsApp}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {isSuperAdmin && onNavigateTab && (
                  <button
                    onClick={() => {
                      closeWidget();
                      onNavigateTab('settings');
                    }}
                    title="Configure WhatsApp in Settings"
                    className="p-1 text-emerald-200 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                  >
                    <SettingsIcon className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={closeWidget}
                  aria-label="Close popup"
                  className="p-1 text-emerald-200 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Recipient Mode Tabs */}
            <div className="mt-3 flex p-1 bg-black/20 rounded-xl border border-white/10 text-xs">
              <button
                type="button"
                onClick={() => {
                  setRecipientMode('agency');
                  setRecipientName('');
                }}
                className={`flex-1 py-1.5 px-2 rounded-lg font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  recipientMode === 'agency'
                    ? 'bg-white text-emerald-900 shadow-xs'
                    : 'text-emerald-100 hover:text-white hover:bg-white/5'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Agency Support</span>
              </button>
              <button
                type="button"
                onClick={() => setRecipientMode('customer')}
                className={`flex-1 py-1.5 px-2 rounded-lg font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  recipientMode === 'customer'
                    ? 'bg-white text-emerald-900 shadow-xs'
                    : 'text-emerald-100 hover:text-white hover:bg-white/5'
                }`}
              >
                <User className="w-3.5 h-3.5" />
                <span>Message Client</span>
              </button>
            </div>
          </div>

          {/* Scrollable Content Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 text-slate-800 text-xs custom-scrollbar">
            {/* Customer / Recipient Details Panel */}
            {recipientMode === 'customer' ? (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-teal-600" />
                    <span>Recipient Information</span>
                  </span>
                  {(activeCustomer || activeBooking) && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveCustomer(null);
                        setActiveBooking(null);
                        setRecipientName('');
                        setTargetPhone('');
                      }}
                      className="text-[10px] text-rose-600 hover:underline cursor-pointer"
                    >
                      Clear Selection
                    </button>
                  )}
                </div>

                {/* Quick Search Dropdown for Customers / Bookings */}
                <div className="relative">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                    <input
                      ref={searchInputRef}
                      type="text"
                      value={customerSearchQuery}
                      onChange={(e) => handleSearchCustomers(e.target.value)}
                      onFocus={() => {
                        if (searchResults.customers.length > 0 || searchResults.bookings.length > 0) {
                          setShowSearchDropdown(true);
                        }
                      }}
                      placeholder="Search Customer Name, Phone, or Booking #..."
                      className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-teal-500 focus:border-teal-500"
                    />
                  </div>

                  {showSearchDropdown && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-lg z-50 max-h-48 overflow-y-auto p-1.5 space-y-1">
                      {isSearching ? (
                        <div className="p-2 text-center text-slate-400 text-[11px]">Searching database...</div>
                      ) : searchResults.customers.length === 0 && searchResults.bookings.length === 0 ? (
                        <div className="p-2 text-center text-slate-400 text-[11px]">No matches found</div>
                      ) : (
                        <>
                          {searchResults.customers.map((c) => (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => handleSelectCustomer(c)}
                              className="w-full text-left p-2 hover:bg-teal-50 rounded-lg transition-colors flex items-center justify-between text-xs cursor-pointer"
                            >
                              <div>
                                <span className="font-bold text-slate-900 block">{c.fullName}</span>
                                <span className="text-[10px] text-slate-500 font-mono">{c.phone || c.whatsapp}</span>
                              </div>
                              <span className="text-[10px] text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded border border-teal-200">
                                {c.city || 'Client'}
                              </span>
                            </button>
                          ))}

                          {searchResults.bookings.map((b) => (
                            <button
                              key={b.id}
                              type="button"
                              onClick={() => handleSelectBooking(b)}
                              className="w-full text-left p-2 hover:bg-teal-50 rounded-lg transition-colors flex items-center justify-between text-xs cursor-pointer border-t border-slate-100"
                            >
                              <div>
                                <span className="font-bold text-slate-900 block">{b.customerName}</span>
                                <span className="text-[10px] text-slate-500">
                                  #{b.bookingNumber} ({b.serviceType})
                                </span>
                              </div>
                              <span className="text-[10px] font-mono text-emerald-700">
                                {formatPKR(b.sellingPrice)}
                              </span>
                            </button>
                          ))}
                        </>
                      )}
                    </div>
                  )}
                </div>

                {/* Active Selected Card if any */}
                {(activeCustomer || activeBooking) && (
                  <div className="p-2 bg-teal-50/60 rounded-lg border border-teal-200/70 flex items-center justify-between">
                    <div>
                      <span className="text-[11px] font-bold text-teal-950 block">
                        {activeCustomer?.fullName || activeBooking?.customerName}
                      </span>
                      <span className="text-[10px] text-teal-700 font-medium">
                        {activeBooking ? `Booking #${activeBooking.bookingNumber} (${activeBooking.serviceType})` : `Code: ${activeCustomer?.customerCode}`}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-emerald-800">
                      {targetPhone ? formatPakPhone(targetPhone) : 'No phone'}
                    </span>
                  </div>
                )}

                {/* Manual Phone & Name Inputs */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-0.5">Recipient Name</label>
                    <input
                      type="text"
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      placeholder="e.g. Tariq Mehmood"
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-teal-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-0.5">WhatsApp #</label>
                    <input
                      type="text"
                      value={targetPhone}
                      onChange={(e) => setTargetPhone(e.target.value)}
                      placeholder="03001234567"
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-mono focus:ring-1 focus:ring-teal-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            ) : (
              /* Agency Support Info Box */
              <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3 flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Phone className="w-4 h-4" />
                </div>
                <div className="flex-1">
                  <span className="text-[11px] font-bold text-emerald-950 block">
                    Official Agency Helpline
                  </span>
                  <p className="text-[10px] text-emerald-800">
                    Direct chat with <strong className="font-mono">+{agencyWhatsApp}</strong> ({companyName})
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-200 text-emerald-900">
                  Online
                </span>
              </div>
            )}

            {/* Quick Messages Section */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                  <span>Quick Message Templates</span>
                </span>
                <span className="text-[10px] text-slate-400 font-medium">Click to generate</span>
              </div>

              {/* Template Buttons Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-2 gap-1.5">
                {templateList.map((tpl) => {
                  const Icon = tpl.icon;
                  const isSelected = selectedTemplate === tpl.key;
                  return (
                    <button
                      key={tpl.key}
                      type="button"
                      onClick={() => setSelectedTemplate(tpl.key)}
                      className={`p-2 rounded-xl border text-left transition-all flex items-start gap-2 cursor-pointer ${
                        isSelected
                          ? 'bg-teal-50 border-teal-500 text-teal-900 ring-1 ring-teal-500 shadow-xs'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <div
                        className={`p-1.5 rounded-lg shrink-0 ${
                          isSelected ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0">
                        <span className="font-bold text-[11px] block leading-tight truncate">
                          {tpl.label}
                        </span>
                        <span className="text-[9px] text-slate-400 block truncate leading-tight mt-0.5">
                          {tpl.description}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Message Textarea & Live Composer */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold text-slate-700 block">
                  Message Preview & Custom Editor
                </label>
                <button
                  type="button"
                  onClick={handleCopyMessage}
                  className="text-[10px] font-semibold text-slate-600 hover:text-teal-700 flex items-center gap-1 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-600" />
                      <span className="text-emerald-600 font-bold">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy Text</span>
                    </>
                  )}
                </button>
              </div>

              <textarea
                value={messageText}
                onChange={(e) => {
                  setSelectedTemplate('custom');
                  setMessageText(e.target.value);
                }}
                rows={5}
                placeholder="Type your WhatsApp message..."
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-500 leading-relaxed font-sans"
              />
              <div className="flex items-center justify-between text-[10px] text-slate-400">
                <span>Supports Urdu/English text</span>
                <span>{messageText.length} characters</span>
              </div>
            </div>
          </div>

          {/* Sticky Action Footer */}
          <div className="p-3 bg-slate-50 border-t border-slate-200 shrink-0 space-y-2">
            <button
              type="button"
              onClick={handleOpenWhatsApp}
              className="w-full py-2.5 px-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl font-bold text-xs shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
            >
              <MessageCircle className="w-4 h-4 fill-white/20" />
              <span>
                {recipientMode === 'agency'
                  ? 'Start WhatsApp Chat with Agency'
                  : `Send via WhatsApp (${targetPhone ? formatPakPhone(targetPhone) : 'Client'})`}
              </span>
              <ExternalLink className="w-3.5 h-3.5 ml-1 opacity-80" />
            </button>

            {/* Persistent Configuration Footer Notice */}
            <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1">
              <span>Official WhatsApp: <strong className="text-slate-700 font-mono">+{agencyWhatsApp}</strong></span>
              {isSuperAdmin && onNavigateTab && (
                <button
                  type="button"
                  onClick={() => {
                    closeWidget();
                    onNavigateTab('settings');
                  }}
                  className="text-teal-700 font-semibold hover:underline flex items-center gap-0.5 cursor-pointer"
                >
                  <SettingsIcon className="w-3 h-3" />
                  <span>Configure Number</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
