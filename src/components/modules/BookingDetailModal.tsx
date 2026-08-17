import React, { useState, useEffect } from 'react';
import {
  X,
  Printer,
  FileSpreadsheet,
  FileText,
  CreditCard,
  Phone,
  Plane,
  Moon,
  Building,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  ExternalLink,
  ShieldCheck,
  RotateCcw,
  Compass
} from 'lucide-react';
import { Booking, Payment, CompanyBankAccount } from '../../types/index.ts';
import { api } from '../../lib/api.ts';
import { formatPKR, formatDate, formatCNIC, formatPakPhone } from '../../lib/formatters.ts';
import { Badge } from '../common/Badge.tsx';
import { WhatsAppButton } from '../common/WhatsAppButton.tsx';
import { PrintDocumentModal, DocumentType } from '../print/PrintDocumentModal.tsx';
import { useNotification } from '../../context/NotificationContext.tsx';
import { useAuth } from '../../context/AuthContext.tsx';
import { useWhatsApp, QuickMessageTemplateKey } from '../../context/WhatsAppContext.tsx';
import { MessageCircle, Send } from 'lucide-react';

interface BookingDetailModalProps {
  bookingId: string | null;
  isOpen: boolean;
  onClose: () => void;
  onBookingUpdated?: () => void;
}

export const BookingDetailModal: React.FC<BookingDetailModalProps> = ({
  bookingId,
  isOpen,
  onClose,
  onBookingUpdated
}) => {
  const { showToast } = useNotification();
  const { currentUser, hasPermission } = useAuth();
  const { openWidget } = useWhatsApp();
  const [booking, setBooking] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [bankAccounts, setBankAccounts] = useState<CompanyBankAccount[]>([]);

  // Add Payment Modal inside Booking
  const [showAddPayment, setShowAddPayment] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'Bank Transfer' | 'Easypaisa' | 'JazzCash' | 'Cheque'>('Bank Transfer');
  const [selectedCompanyBankId, setSelectedCompanyBankId] = useState('');
  const [trxRef, setTrxRef] = useState('');
  const [paymentNotes, setPaymentNotes] = useState('');

  // Print Document Modal
  const [printDocType, setPrintDocType] = useState<DocumentType | null>(null);
  const [printData, setPrintData] = useState<any>(null);

  const loadBooking = async () => {
    if (!bookingId) return;
    setLoading(true);
    try {
      const [bData, banks] = await Promise.all([
        api.getBooking(bookingId),
        api.getCompanyBankAccounts()
      ]);
      setBooking(bData);
      setBankAccounts(banks);
      if (banks.length > 0 && !selectedCompanyBankId) {
        setSelectedCompanyBankId(banks[0].id);
      }
      setPaymentAmount(bData.remainingAmount || 0);
    } catch (err: any) {
      showToast('error', 'Error', err.message || 'Failed to load booking');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && bookingId) {
      loadBooking();
    }
  }, [isOpen, bookingId]);

  if (!isOpen || !bookingId) return null;

  const handleStatusChange = async (newStatus: string) => {
    try {
      await api.updateBooking(bookingId, { status: newStatus as any });
      showToast('success', 'Status Updated', `Booking status changed to ${newStatus}`);
      loadBooking();
      if (onBookingUpdated) onBookingUpdated();
    } catch (err: any) {
      showToast('error', 'Error', err.message);
    }
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (paymentAmount <= 0) {
      showToast('error', 'Invalid Amount', 'Please enter a valid payment amount.');
      return;
    }

    try {
      const bank = bankAccounts.find((b) => b.id === selectedCompanyBankId);
      const res = await api.createPayment({
        bookingId: booking.id,
        bookingNumber: booking.bookingNumber,
        customerId: booking.customerId,
        customerName: booking.customerName,
        amount: paymentAmount,
        paymentMethod,
        companyBankAccountId: selectedCompanyBankId,
        companyBankAccountName: bank?.bankName,
        transactionReference: trxRef || `TRX-${Date.now().toString().slice(-6)}`,
        date: new Date().toISOString().slice(0, 10),
        notes: paymentNotes || 'Installment received',
        recordedBy: currentUser?.name || 'Accounts'
      });

      showToast('success', 'Payment Recorded', `Receipt #${res.receipt.receiptNumber} generated.`);
      setShowAddPayment(false);
      loadBooking();
      if (onBookingUpdated) onBookingUpdated();
    } catch (err: any) {
      showToast('error', 'Payment Failed', err.message);
    }
  };

  const openInvoicePrint = () => {
    // Check if invoice exists in booking or create on the fly
    const inv = booking.invoices?.[0] || {
      invoiceNumber: `INV-${booking.bookingNumber}`,
      bookingId: booking.id,
      bookingNumber: booking.bookingNumber,
      customerId: booking.customerId,
      customerName: booking.customerName,
      customerPhone: booking.customerPhone,
      customerCnic: booking.customerCnic,
      serviceType: booking.serviceType,
      date: new Date().toISOString().slice(0, 10),
      dueDate: booking.travelDate,
      items: [
        {
          description: `${booking.serviceType} Booking Reference #${booking.bookingNumber} (${booking.passengersCount} Pax)`,
          quantity: booking.passengersCount,
          unitPrice: Math.round(booking.sellingPrice / booking.passengersCount),
          total: booking.sellingPrice
        }
      ],
      subtotal: booking.sellingPrice,
      discount: 0,
      totalAmount: booking.sellingPrice,
      paidAmount: booking.paidAmount,
      remainingAmount: booking.remainingAmount,
      paymentStatus: booking.paymentStatus,
      createdBy: currentUser?.name || 'Agent'
    };
    setPrintData(inv);
    setPrintDocType('invoice');
  };

  const openVoucherPrint = () => {
    const vch = {
      voucherNumber: `VCH-${booking.bookingNumber}`,
      bookingId: booking.id,
      bookingNumber: booking.bookingNumber,
      customerId: booking.customerId,
      customerName: booking.customerName,
      customerPhone: booking.customerPhone,
      serviceType: booking.serviceType,
      travelDate: booking.travelDate,
      passengers: booking.passengers,
      flightDetail: booking.flightDetail,
      umrahDetail: booking.umrahDetail,
      hajjDetail: booking.hajjDetail,
      hotelDetail: booking.hotelDetail,
      transportDetail: booking.transportDetail,
      supplierName: booking.supplierName,
      issueDate: new Date().toISOString().slice(0, 10)
    };
    setPrintData(vch);
    if (booking.serviceType === 'Flight') {
      setPrintDocType('flight-ticket');
    } else if (booking.serviceType === 'Umrah') {
      setPrintDocType('umrah-voucher');
    } else if (booking.serviceType === 'Hajj') {
      setPrintDocType('hajj-voucher');
    } else if (booking.serviceType === 'Hotel') {
      setPrintDocType('hotel-voucher');
    } else if (booking.serviceType === 'Transport') {
      setPrintDocType('transport-voucher');
    } else {
      setPrintDocType('umrah-voucher');
    }
  };

  const openReceiptPrint = (p: Payment) => {
    const rc = {
      receiptNumber: `REC-${p.paymentNumber}`,
      bookingNumber: booking.bookingNumber,
      customerName: booking.customerName,
      serviceType: booking.serviceType,
      date: p.date,
      paymentMethod: p.paymentMethod,
      companyBankAccountName: p.companyBankAccountName,
      transactionReference: p.transactionReference,
      amountPaid: p.amount,
      totalBookingAmount: booking.sellingPrice,
      totalPaidToDate: booking.paidAmount,
      remainingBalance: booking.remainingAmount,
      receivedBy: p.receivedBy || 'Staff'
    };
    setPrintData(rc);
    setPrintDocType('receipt');
  };

  return (
    <>
      <div className="fixed inset-0 z-50 overflow-y-auto no-print">
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" onClick={onClose} />
        <div className="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
          <div className="relative transform overflow-hidden rounded-2xl bg-white text-left shadow-2xl transition-all sm:my-8 w-full max-w-4xl border border-slate-100 flex flex-col max-h-[90vh]">
            {/* Header */}
            <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white p-6 flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 className="text-xl font-bold font-heading">{booking?.bookingNumber}</h2>
                  <Badge status={booking?.status || 'Confirmed'} size="sm" />
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold text-xs border border-emerald-500/30">
                    {booking?.serviceType}
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-1">
                  Lead Passenger: <span className="font-bold text-white">{booking?.customerName}</span> | Travel Date: {formatDate(booking?.travelDate)}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    openWidget({
                      booking,
                      phone: booking.customerPhone,
                      name: booking.customerName,
                      template: 'booking_confirmation'
                    })
                  }
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600/90 hover:bg-emerald-500 text-xs font-bold text-white shadow-sm border border-emerald-400/40 cursor-pointer"
                  title="Dispatch WhatsApp to Customer"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp Client</span>
                </button>

                <button
                  onClick={openInvoicePrint}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white border border-white/20 cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
                  Print Invoice
                </button>

                <button
                  onClick={openVoucherPrint}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white shadow-sm cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print Voucher / Ticket
                </button>

                <button
                  onClick={onClose}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 ml-2 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto flex-1 space-y-6 text-xs">
              {loading ? (
                <div className="py-12 text-center text-slate-500 font-medium">Loading booking record...</div>
              ) : !booking ? (
                <div className="py-12 text-center text-slate-500">Booking not found.</div>
              ) : (
                <>
                  {/* Status & Financial Summary Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
                      <span className="text-slate-400 block mb-1">Selling Price</span>
                      <span className="text-base font-extrabold text-slate-900">{formatPKR(booking.sellingPrice)}</span>
                      <span className="text-[10px] text-slate-500 block mt-1">Cost: {formatPKR(booking.netCost)}</span>
                    </div>

                    <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4">
                      <span className="text-emerald-800 block mb-1">Total Paid</span>
                      <span className="text-base font-extrabold text-emerald-700">{formatPKR(booking.paidAmount)}</span>
                      <span className="text-[10px] text-emerald-600 block mt-1 font-semibold">{booking.paymentStatus}</span>
                    </div>

                    <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4">
                      <span className="text-rose-800 block mb-1">Remaining Balance</span>
                      <span className="text-base font-extrabold text-rose-700">{formatPKR(booking.remainingAmount)}</span>
                      <span className="text-[10px] text-rose-600 block mt-1">Payment recovery</span>
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col justify-between">
                      <span className="text-slate-400 block mb-1">Booking Status</span>
                      <select
                        value={booking.status}
                        onChange={(e) => handleStatusChange(e.target.value)}
                        className="w-full p-1.5 border border-slate-300 rounded-xl bg-white font-bold text-slate-800 focus:ring-2 focus:ring-emerald-500"
                      >
                        <option value="Inquiry">Inquiry</option>
                        <option value="Reserved">Reserved</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Ticketed">Ticketed / Issued</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </div>
                  </div>

                  {/* WhatsApp Quick Dispatch Bar for this Customer */}
                  <div className="bg-gradient-to-r from-emerald-50 via-teal-50/70 to-emerald-50 border border-emerald-200 rounded-2xl p-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-emerald-200/60">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shadow-xs">
                          <MessageCircle className="w-4 h-4" />
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-emerald-950">
                            WhatsApp Customer Dispatch ({booking.customerName})
                          </h4>
                          <p className="text-[10px] text-emerald-700 font-mono">
                            Target Number: {formatPakPhone(booking.customerPhone)}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          openWidget({
                            booking,
                            phone: booking.customerPhone,
                            name: booking.customerName,
                            template: 'general_inquiry'
                          })
                        }
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 hover:text-emerald-950 cursor-pointer"
                      >
                        <span>Open WhatsApp Composer</span>
                        <Send className="w-3 h-3" />
                      </button>
                    </div>

                    {/* Quick Template Chips */}
                    <div className="pt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          openWidget({
                            booking,
                            phone: booking.customerPhone,
                            name: booking.customerName,
                            template: 'booking_confirmation'
                          })
                        }
                        className="px-2.5 py-1 rounded-lg bg-white border border-emerald-300 hover:bg-emerald-100/70 text-emerald-900 text-[11px] font-semibold transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
                      >
                        <span>🎫 Confirmation</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          openWidget({
                            booking,
                            phone: booking.customerPhone,
                            name: booking.customerName,
                            template: 'payment_reminder'
                          })
                        }
                        className="px-2.5 py-1 rounded-lg bg-white border border-emerald-300 hover:bg-emerald-100/70 text-emerald-900 text-[11px] font-semibold transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
                      >
                        <span>💳 Payment Reminder</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          openWidget({
                            booking,
                            phone: booking.customerPhone,
                            name: booking.customerName,
                            template: 'invoice'
                          })
                        }
                        className="px-2.5 py-1 rounded-lg bg-white border border-emerald-300 hover:bg-emerald-100/70 text-emerald-900 text-[11px] font-semibold transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
                      >
                        <span>📄 Invoice</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          openWidget({
                            booking,
                            phone: booking.customerPhone,
                            name: booking.customerName,
                            template: 'receipt'
                          })
                        }
                        className="px-2.5 py-1 rounded-lg bg-white border border-emerald-300 hover:bg-emerald-100/70 text-emerald-900 text-[11px] font-semibold transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
                      >
                        <span>🧾 Receipt</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          openWidget({
                            booking,
                            phone: booking.customerPhone,
                            name: booking.customerName,
                            template: 'voucher'
                          })
                        }
                        className="px-2.5 py-1 rounded-lg bg-white border border-emerald-300 hover:bg-emerald-100/70 text-emerald-900 text-[11px] font-semibold transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
                      >
                        <span>📜 Travel Voucher</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          openWidget({
                            booking,
                            phone: booking.customerPhone,
                            name: booking.customerName,
                            template: 'travel_reminder'
                          })
                        }
                        className="px-2.5 py-1 rounded-lg bg-white border border-emerald-300 hover:bg-emerald-100/70 text-emerald-900 text-[11px] font-semibold transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
                      >
                        <span>✈️ Travel Reminder</span>
                      </button>
                    </div>
                  </div>

                  {/* Service Specific Cards */}
                  {booking.serviceType === 'Flight' && booking.flightDetail && (
                    <div className="border border-sky-200 bg-sky-50/40 rounded-2xl p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sky-900 text-sm flex items-center gap-1.5">
                          <Plane className="w-4 h-4 text-sky-700" />
                          Flight Details (Airline: {booking.flightDetail.airline})
                        </span>
                        <span className="font-mono bg-sky-200 text-sky-900 px-3 py-1 rounded-lg font-extrabold">
                          PNR: {booking.flightDetail.pnr}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white p-3.5 rounded-xl border border-sky-100">
                        <div>
                          <span className="text-slate-400 block">Flight #</span>
                          <span className="font-bold text-slate-800">{booking.flightDetail.flightNumber}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block">Sector</span>
                          <span className="font-bold text-slate-800">{booking.flightDetail.departureAirport} &rarr; {booking.flightDetail.arrivalAirport}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block">Cabin Class</span>
                          <span className="font-bold text-slate-800">{booking.flightDetail.cabinClass}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block">Baggage</span>
                          <span className="font-bold text-slate-800">{booking.flightDetail.baggageAllowance}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {booking.serviceType === 'Umrah' && booking.umrahDetail && (
                    <div className="border border-emerald-200 bg-emerald-50/40 rounded-2xl p-5 space-y-3">
                      <span className="font-bold text-emerald-900 text-sm flex items-center gap-1.5">
                        <Moon className="w-4 h-4 text-emerald-700" />
                        Umrah Holy Cities Accommodations & Package
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="bg-white p-4 rounded-xl border border-emerald-100">
                          <span className="font-bold text-slate-900 block text-xs">Makkah Hotel</span>
                          <p className="font-semibold text-emerald-700 text-sm mt-0.5">{booking.umrahDetail.makkahHotel}</p>
                          <p className="text-slate-600 mt-1">{booking.umrahDetail.makkahNights} Nights • Room: {booking.umrahDetail.makkahRoomType}</p>
                        </div>
                        <div className="bg-white p-4 rounded-xl border border-emerald-100">
                          <span className="font-bold text-slate-900 block text-xs">Madinah Hotel</span>
                          <p className="font-semibold text-emerald-700 text-sm mt-0.5">{booking.umrahDetail.madinahHotel}</p>
                          <p className="text-slate-600 mt-1">{booking.umrahDetail.madinahNights} Nights • Room: {booking.umrahDetail.madinahRoomType}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Passengers List */}
                  <div>
                    <h4 className="font-bold text-slate-900 uppercase tracking-wider mb-2">
                      Passenger Information ({booking.passengers?.length || 0} Travelers)
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {booking.passengers?.map((p: any, idx: number) => (
                        <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                          <div>
                            <p className="font-bold text-slate-900">
                              {idx + 1}. {p.title} {p.fullName}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              Passport: <span className="font-semibold text-slate-700">{p.passportNumber || 'N/A'}</span> | Type: {p.passengerType}
                            </p>
                          </div>
                          {p.seatNumber && (
                            <span className="bg-slate-200 px-2 py-0.5 rounded text-[10px] font-bold text-slate-700">
                              Seat: {p.seatNumber}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Payments Ledger for this Booking */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h4 className="font-bold text-slate-900 uppercase tracking-wider">Payment Transactions</h4>
                        <p className="text-slate-500">Installments and bank deposits received for this booking</p>
                      </div>
                      {hasPermission('accounts', 'create') && (
                        <button
                          onClick={() => setShowAddPayment(!showAddPayment)}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700 transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          {showAddPayment ? 'Cancel' : 'Receive Payment'}
                        </button>
                      )}
                    </div>

                    {showAddPayment && (
                      <form onSubmit={handleRecordPayment} className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 mb-4 space-y-3">
                        <h5 className="font-bold text-emerald-900">Receive Customer Payment</h5>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label className="font-semibold block mb-1">Amount to Collect (PKR)</label>
                            <input
                              type="number"
                              required
                              value={paymentAmount}
                              onChange={(e) => setPaymentAmount(Number(e.target.value))}
                              className="w-full p-2 border border-slate-300 rounded-xl bg-white font-bold text-emerald-700"
                            />
                          </div>
                          <div>
                            <label className="font-semibold block mb-1">Payment Method</label>
                            <select
                              value={paymentMethod}
                              onChange={(e) => setPaymentMethod(e.target.value as any)}
                              className="w-full p-2 border border-slate-300 rounded-xl bg-white"
                            >
                              <option value="Bank Transfer">Bank Transfer (IBFT)</option>
                              <option value="Cash">Counter Cash</option>
                              <option value="Easypaisa">Easypaisa</option>
                              <option value="JazzCash">JazzCash</option>
                              <option value="Cheque">Cheque</option>
                            </select>
                          </div>
                          <div>
                            <label className="font-semibold block mb-1">Company Bank Account</label>
                            <select
                              value={selectedCompanyBankId}
                              onChange={(e) => setSelectedCompanyBankId(e.target.value)}
                              className="w-full p-2 border border-slate-300 rounded-xl bg-white"
                            >
                              {bankAccounts.map((b) => (
                                <option key={b.id} value={b.id}>
                                  {b.bankName} ({b.accountNumber})
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="sm:col-span-2">
                            <label className="font-semibold block mb-1">TRX ID / Reference Number</label>
                            <input
                              type="text"
                              value={trxRef}
                              onChange={(e) => setTrxRef(e.target.value)}
                              placeholder="e.g. IBFT-094819"
                              className="w-full p-2 border border-slate-300 rounded-xl bg-white font-mono"
                            />
                          </div>
                          <div className="flex items-end">
                            <button
                              type="submit"
                              className="w-full py-2 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 shadow-md"
                            >
                              Save & Issue Receipt
                            </button>
                          </div>
                        </div>
                      </form>
                    )}

                    <div className="space-y-2">
                      {!booking.payments || booking.payments.length === 0 ? (
                        <div className="text-center py-6 text-slate-400 bg-slate-50 rounded-2xl">
                          No payments recorded yet.
                        </div>
                      ) : (
                        booking.payments.map((p: any) => (
                          <div
                            key={p.id}
                            className="p-3.5 bg-white border border-slate-200 rounded-xl flex items-center justify-between hover:border-emerald-300 transition-all"
                          >
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-slate-900">{p.paymentNumber}</span>
                                <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold text-[10px]">
                                  {p.paymentMethod}
                                </span>
                              </div>
                              <p className="text-slate-500 mt-0.5">
                                Date: {formatDate(p.date)} {p.companyBankAccountName ? `• ${p.companyBankAccountName}` : ''}
                                {p.transactionReference ? ` • TRX: ${p.transactionReference}` : ''}
                              </p>
                            </div>
                            <div className="flex items-center gap-3">
                              <div className="text-right">
                                <span className="text-base font-extrabold text-emerald-700 block">{formatPKR(p.amount)}</span>
                                <span className="text-[10px] text-slate-400">Recv by {p.recordedBy}</span>
                              </div>
                              <button
                                onClick={() => openReceiptPrint(p)}
                                className="p-2 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 transition-colors"
                                title="Print Payment Receipt"
                              >
                                <Printer className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Print Document Modal */}
      {printDocType && printData && (
        <PrintDocumentModal
          isOpen={!!printDocType}
          onClose={() => setPrintDocType(null)}
          documentType={printDocType}
          data={printData}
        />
      )}
    </>
  );
};
