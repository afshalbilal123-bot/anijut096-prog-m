import React, { useState, useEffect } from 'react';
import {
  X,
  CreditCard,
  FileText,
  CalendarCheck,
  RotateCcw,
  Plus,
  Trash2,
  ExternalLink,
  Phone,
  Mail,
  MapPin,
  ShieldCheck,
  Clock,
  Printer,
  Download,
  AlertCircle,
  Building2,
  Landmark
} from 'lucide-react';
import { Customer, CustomerBankAccount, CustomerDocument } from '../../types/index.ts';
import { api } from '../../lib/api.ts';
import { formatPKR, formatDate, formatCNIC, formatPakPhone } from '../../lib/formatters.ts';
import { Badge } from '../common/Badge.tsx';
import { WhatsAppButton } from '../common/WhatsAppButton.tsx';
import { FileUpload } from '../common/FileUpload.tsx';
import { PrintDocumentModal } from '../print/PrintDocumentModal.tsx';
import { useNotification } from '../../context/NotificationContext.tsx';
import { useAuth } from '../../context/AuthContext.tsx';
import { useWhatsApp } from '../../context/WhatsAppContext.tsx';
import { MessageCircle } from 'lucide-react';

interface CustomerDetailModalProps {
  customerId: string | null;
  isOpen: boolean;
  onClose: () => void;
  onEditCustomer: (customer: Customer) => void;
  onInspectBooking?: (bookingId: string) => void;
}

export const CustomerDetailModal: React.FC<CustomerDetailModalProps> = ({
  customerId,
  isOpen,
  onClose,
  onEditCustomer,
  onInspectBooking
}) => {
  const { showToast } = useNotification();
  const { hasPermission } = useAuth();
  const { openWidget } = useWhatsApp();
  const [customer, setCustomer] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'banks' | 'docs' | 'bookings' | 'payments' | 'recovery'>('overview');
  const [loading, setLoading] = useState(false);
  const [isPrintOpen, setIsPrintOpen] = useState(false);

  // Add Bank Account Form State
  const [showAddBank, setShowAddBank] = useState(false);
  const [newBank, setNewBank] = useState({
    bankName: 'Meezan Bank Limited',
    accountTitle: '',
    accountNumber: '',
    iban: '',
    branchCode: '',
    branchCity: 'Lahore',
    isPrimary: false
  });

  // Add Document Form State
  const [showAddDoc, setShowAddDoc] = useState(false);
  const [newDoc, setNewDoc] = useState({
    documentType: 'Passport Scan',
    documentNumber: '',
    fileName: '',
    fileUrl: '',
    fileSize: '',
    expiryDate: ''
  });

  const loadCustomerData = async () => {
    if (!customerId) return;
    setLoading(true);
    try {
      const data = await api.getCustomer(customerId);
      setCustomer(data);
    } catch (err: any) {
      showToast('error', 'Failed to load customer profile', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && customerId) {
      loadCustomerData();
    }
  }, [isOpen, customerId]);

  if (!isOpen || !customerId) return null;

  const handleAddBank = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBank.accountNumber || !newBank.accountTitle) {
      showToast('error', 'Missing Information', 'Account Number and Title are required.');
      return;
    }
    try {
      await api.addCustomerBankAccount(customerId, newBank);
      showToast('success', 'Bank Account Added', 'New bank account linked to customer.');
      setShowAddBank(false);
      setNewBank({
        bankName: 'Meezan Bank Limited',
        accountTitle: '',
        accountNumber: '',
        iban: '',
        branchCode: '',
        branchCity: 'Lahore',
        isPrimary: false
      });
      loadCustomerData();
    } catch (err: any) {
      showToast('error', 'Error', err.message);
    }
  };

  const handleDeleteBank = async (bankId: string) => {
    if (!window.confirm('Are you sure you want to remove this bank account?')) return;
    try {
      await api.deleteCustomerBankAccount(bankId);
      showToast('success', 'Removed', 'Bank account removed.');
      loadCustomerData();
    } catch (err: any) {
      showToast('error', 'Error', err.message);
    }
  };

  const handleAddDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDoc.fileUrl) {
      showToast('error', 'Upload Required', 'Please upload a document file first.');
      return;
    }
    try {
      await api.addCustomerDocument(customerId, newDoc);
      showToast('success', 'Document Saved', 'Customer document has been attached.');
      setShowAddDoc(false);
      setNewDoc({
        documentType: 'Passport Scan',
        documentNumber: '',
        fileName: '',
        fileUrl: '',
        fileSize: '',
        expiryDate: ''
      });
      loadCustomerData();
    } catch (err: any) {
      showToast('error', 'Error', err.message);
    }
  };

  const handleDeleteDoc = async (docId: string) => {
    if (!window.confirm('Delete this customer document?')) return;
    try {
      await api.deleteCustomerDocument(docId);
      showToast('success', 'Deleted', 'Document deleted.');
      loadCustomerData();
    } catch (err: any) {
      showToast('error', 'Error', err.message);
    }
  };

  const pakistaniBanks = [
    'Meezan Bank Limited',
    'Habib Bank Limited (HBL)',
    'United Bank Limited (UBL)',
    'MCB Bank Limited',
    'Bank Alfalah',
    'Faysal Bank',
    'Allied Bank Limited (ABL)',
    'Bank of Punjab (BOP)',
    'Askari Bank',
    'Standard Chartered Pakistan',
    'Dubai Islamic Bank Pakistan',
    'BankIslami Pakistan',
    'Soneri Bank',
    'JS Bank',
    'Easypaisa / Telenor Microfinance',
    'JazzCash / Mobilink Microfinance',
    'SadaPay',
    'NayaPay'
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto no-print">
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" onClick={onClose} />
      <div className="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
        <div className="relative transform overflow-hidden rounded-2xl bg-white text-left shadow-2xl transition-all sm:my-8 w-full max-w-4xl border border-slate-100 flex flex-col max-h-[90vh]">
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white p-6 flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center font-bold text-xl font-heading shadow-lg border-2 border-white/20">
                {customer?.fullName ? customer.fullName.slice(0, 2).toUpperCase() : 'CU'}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold font-heading">{customer?.fullName}</h2>
                  <Badge status={customer?.status || 'Active'} size="sm" />
                </div>
                <p className="text-xs text-emerald-300 font-semibold mt-0.5">
                  ID: {customer?.customerCode} | CNIC: {formatCNIC(customer?.cnic)} | Passport: {customer?.passportNumber || 'N/A'}
                </p>
                <div className="flex items-center gap-4 text-xs text-slate-300 mt-2">
                  <span className="flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-emerald-400" />
                    {formatPakPhone(customer?.phone)}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                    {customer?.city}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsPrintOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white border border-white/20 cursor-pointer"
                title="Print Customer Profile & Ledger"
              >
                <Printer className="w-4 h-4 text-emerald-400" />
                Print Statement
              </button>
              <button
                onClick={() =>
                  openWidget({
                    customer,
                    phone: customer?.whatsapp || customer?.phone,
                    name: customer?.fullName,
                    template: customer?.outstandingBalance > 0 ? 'payment_reminder' : 'general_inquiry'
                  })
                }
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white shadow-sm border border-emerald-400/40 cursor-pointer"
                title="Open WhatsApp Quick Templates"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp Client</span>
              </button>
              {hasPermission('customers', 'edit') && (
                <button
                  onClick={() => {
                    onClose();
                    onEditCustomer(customer);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white border border-white/20"
                >
                  Edit Profile
                </button>
              )}
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex border-b border-slate-200 px-6 bg-slate-50/70 overflow-x-auto">
            {[
              { id: 'overview', label: 'Overview & Bio' },
              { id: 'banks', label: `Customer Bank Accounts (${customer?.customerBankAccounts?.length || 0})` },
              { id: 'docs', label: `Documents (${customer?.documents?.length || 0})` },
              { id: 'bookings', label: `Booking History (${customer?.bookings?.length || 0})` },
              { id: 'payments', label: `Payments & Ledger (${customer?.payments?.length || 0})` },
              { id: 'recovery', label: `Payment Recovery (${customer?.recoveryFollowUps?.length || 0})` }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-3 px-4 text-xs font-bold whitespace-nowrap border-b-2 transition-all cursor-pointer ${
                  activeTab === tab.id
                    ? 'border-emerald-600 text-emerald-700 bg-white'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="p-6 overflow-y-auto flex-1 text-xs">
            {loading ? (
              <div className="py-12 text-center text-slate-500 font-medium">Loading customer profile...</div>
            ) : !customer ? (
              <div className="py-12 text-center text-slate-500">Customer record not found.</div>
            ) : (
              <>
                {/* 1. OVERVIEW TAB */}
                {activeTab === 'overview' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 border border-slate-200/70 rounded-2xl p-4">
                      <div>
                        <span className="text-slate-400 font-medium block">CNIC Number</span>
                        <span className="font-bold text-slate-900 text-sm">{formatCNIC(customer.cnic)}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-medium block">Passport Number</span>
                        <span className="font-bold text-slate-900 text-sm">{customer.passportNumber || 'Not Uploaded'}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-medium block">Passport Expiry</span>
                        <span className="font-semibold text-slate-800">{formatDate(customer.passportExpiryDate)}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-medium block">Date of Birth</span>
                        <span className="font-semibold text-slate-800">{formatDate(customer.dateOfBirth)}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-medium block">Gender</span>
                        <span className="font-semibold text-slate-800">{customer.gender}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-medium block">Registered City</span>
                        <span className="font-semibold text-slate-800">{customer.city}</span>
                      </div>
                      <div className="sm:col-span-3 border-t border-slate-200/60 pt-3">
                        <span className="text-slate-400 font-medium block">Permanent Address</span>
                        <span className="font-semibold text-slate-800">{customer.address || 'Address not on file'}</span>
                      </div>
                    </div>

                    {/* Emergency Contacts */}
                    <div className="bg-amber-50/60 border border-amber-200/70 rounded-2xl p-4">
                      <h4 className="font-bold text-amber-900 mb-2">Emergency Relative Contact</h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <span className="text-slate-500 block">Relative / Kin Name:</span>
                          <span className="font-bold text-slate-900">{customer.emergencyContactName || 'N/A'}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block">Emergency Phone:</span>
                          <span className="font-bold text-slate-900">{formatPakPhone(customer.emergencyContactPhone)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Financial Summary */}
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
                        <span className="text-slate-500 block">Total Lifetime Bookings</span>
                        <span className="text-lg font-extrabold text-slate-900">{customer.bookings?.length || 0}</span>
                      </div>
                      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4">
                        <span className="text-emerald-800 font-medium block">Total Paid to Agency</span>
                        <span className="text-lg font-extrabold text-emerald-700">
                          {formatPKR(customer.payments?.reduce((sum: number, p: any) => sum + (p.amount || 0), 0) || 0)}
                        </span>
                      </div>
                      <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4">
                        <span className="text-rose-800 font-medium block">Outstanding Due Balance</span>
                        <span className="text-lg font-extrabold text-rose-700">
                          {formatPKR(customer.bookings?.reduce((sum: number, b: any) => sum + (b.remainingAmount || 0), 0) || 0)}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. CUSTOMER BANK ACCOUNTS TAB */}
                {activeTab === 'banks' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">Customer's Bank Accounts</h4>
                        <p className="text-slate-500">Record customer bank accounts for remittances, refund reversals and cheque verifications.</p>
                      </div>
                      <button
                        onClick={() => setShowAddBank(!showAddBank)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700 transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        {showAddBank ? 'Cancel' : 'Add Bank Account'}
                      </button>
                    </div>

                    {showAddBank && (
                      <form onSubmit={handleAddBank} className="bg-emerald-50/50 border border-emerald-200 rounded-2xl p-4 space-y-3">
                        <h5 className="font-bold text-emerald-900">Link New Bank Account</h5>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="font-semibold block mb-1">Bank Name</label>
                            <select
                              value={newBank.bankName}
                              onChange={(e) => setNewBank({ ...newBank, bankName: e.target.value })}
                              className="w-full p-2 border border-slate-300 rounded-xl bg-white"
                            >
                              {pakistaniBanks.map((b) => (
                                <option key={b} value={b}>{b}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="font-semibold block mb-1">Account Title</label>
                            <input
                              type="text"
                              required
                              value={newBank.accountTitle}
                              onChange={(e) => setNewBank({ ...newBank, accountTitle: e.target.value })}
                              placeholder={customer.fullName}
                              className="w-full p-2 border border-slate-300 rounded-xl bg-white"
                            />
                          </div>
                          <div>
                            <label className="font-semibold block mb-1">Account Number</label>
                            <input
                              type="text"
                              required
                              value={newBank.accountNumber}
                              onChange={(e) => setNewBank({ ...newBank, accountNumber: e.target.value })}
                              placeholder="02010103948291"
                              className="w-full p-2 border border-slate-300 rounded-xl bg-white"
                            />
                          </div>
                          <div>
                            <label className="font-semibold block mb-1">IBAN (24 Digits)</label>
                            <input
                              type="text"
                              value={newBank.iban}
                              onChange={(e) => setNewBank({ ...newBank, iban: e.target.value.toUpperCase() })}
                              placeholder="PK65MEZN0002010103948291"
                              className="w-full p-2 border border-slate-300 rounded-xl bg-white uppercase"
                            />
                          </div>
                        </div>
                        <div className="flex justify-end pt-2">
                          <button
                            type="submit"
                            className="px-4 py-2 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700"
                          >
                            Save Bank Account
                          </button>
                        </div>
                      </form>
                    )}

                    <div className="space-y-3">
                      {!customer.customerBankAccounts || customer.customerBankAccounts.length === 0 ? (
                        <div className="text-center py-8 text-slate-400 bg-slate-50 rounded-2xl">
                          No customer bank accounts linked yet.
                        </div>
                      ) : (
                        customer.customerBankAccounts.map((acc: CustomerBankAccount) => (
                          <div
                            key={acc.id}
                            className="p-4 rounded-2xl bg-white border border-slate-200 flex items-center justify-between shadow-xs hover:border-emerald-300 transition-all"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
                                <Landmark className="w-5 h-5" />
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-bold text-slate-900 text-sm">{acc.bankName}</span>
                                  {(acc as any).isPrimary && (
                                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                                      Primary
                                    </span>
                                  )}
                                </div>
                                <p className="text-slate-600 font-semibold mt-0.5">
                                  Title: {acc.accountTitle} | A/C: {acc.accountNumber}
                                </p>
                                {acc.iban && <p className="text-slate-400 font-mono text-[11px]">IBAN: {acc.iban}</p>}
                              </div>
                            </div>
                            <button
                              onClick={() => handleDeleteBank(acc.id)}
                              className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-colors"
                              title="Delete Bank Account"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {/* 3. DOCUMENTS TAB */}
                {activeTab === 'docs' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">Customer Travel Documents</h4>
                        <p className="text-slate-500">Passports, CNIC scans, Visa copies, and photographs saved securely on server.</p>
                      </div>
                      <button
                        onClick={() => setShowAddDoc(!showAddDoc)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700 transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        {showAddDoc ? 'Cancel' : 'Upload Document'}
                      </button>
                    </div>

                    {showAddDoc && (
                      <form onSubmit={handleAddDocument} className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-4">
                        <h5 className="font-bold text-slate-900">Upload New Customer Document</h5>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="font-semibold block mb-1">Document Category</label>
                            <select
                              value={newDoc.documentType}
                              onChange={(e) => setNewDoc({ ...newDoc, documentType: e.target.value })}
                              className="w-full p-2 border border-slate-300 rounded-xl bg-white"
                            >
                              <option value="Passport Scan">Passport Scan (First 2 Pages)</option>
                              <option value="CNIC Front & Back">CNIC Front & Back</option>
                              <option value="Saudi Visa Document">Saudi Visa Document (Umrah/Hajj)</option>
                              <option value="Airline E-Ticket">Airline E-Ticket</option>
                              <option value="Vaccination Certificate">Polio / Meningitis Vaccine Certificate</option>
                              <option value="Passport Size Photo">Passport Size Photo (Blue/White BG)</option>
                              <option value="Other Document">Other Document</option>
                            </select>
                          </div>
                          <div>
                            <label className="font-semibold block mb-1">Document / Passport # (Optional)</label>
                            <input
                              type="text"
                              value={newDoc.documentNumber}
                              onChange={(e) => setNewDoc({ ...newDoc, documentNumber: e.target.value })}
                              placeholder="e.g. AB9482910"
                              className="w-full p-2 border border-slate-300 rounded-xl bg-white"
                            />
                          </div>
                        </div>

                        {/* Drag and Drop File Upload Component */}
                        <FileUpload
                          onUploadComplete={({ fileUrl, fileName, fileSize }) => {
                            setNewDoc((prev) => ({
                              ...prev,
                              fileUrl,
                              fileName,
                              fileSize: fileSize || ''
                            }));
                          }}
                          label="Select or Drag Document File"
                        />

                        <div className="flex justify-end pt-2">
                          <button
                            type="submit"
                            className="px-4 py-2 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 shadow-md"
                          >
                            Save Document
                          </button>
                        </div>
                      </form>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {!customer.documents || customer.documents.length === 0 ? (
                        <div className="sm:col-span-2 text-center py-8 text-slate-400 bg-slate-50 rounded-2xl">
                          No documents uploaded for this customer yet.
                        </div>
                      ) : (
                        customer.documents.map((doc: CustomerDocument) => (
                          <div
                            key={doc.id}
                            className="p-4 rounded-2xl bg-white border border-slate-200 flex items-center justify-between shadow-xs hover:border-emerald-300 transition-all"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center font-bold">
                                <FileText className="w-5 h-5" />
                              </div>
                              <div className="min-w-0">
                                <span className="font-bold text-slate-900 block truncate">{doc.documentType}</span>
                                <p className="text-slate-500 text-[11px] truncate">{doc.fileName}</p>
                                <span className="text-[10px] text-slate-400">{formatDate(doc.uploadDate || (doc as any).createdAt)} {doc.fileSize ? `• ${doc.fileSize}` : ''}</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-1">
                              <a
                                href={doc.fileUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-xl transition-colors"
                                title="View Document"
                              >
                                <ExternalLink className="w-4 h-4" />
                              </a>
                              <button
                                onClick={() => handleDeleteDoc(doc.id)}
                                className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-colors"
                                title="Delete Document"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {/* 4. BOOKINGS TAB */}
                {activeTab === 'bookings' && (
                  <div className="space-y-3">
                    {!customer.bookings || customer.bookings.length === 0 ? (
                      <div className="text-center py-8 text-slate-400 bg-slate-50 rounded-2xl">
                        No bookings found for this customer.
                      </div>
                    ) : (
                      customer.bookings.map((b: any) => (
                        <div
                          key={b.id}
                          onClick={() => {
                            if (onInspectBooking) {
                              onClose();
                              onInspectBooking(b.id);
                            }
                          }}
                          className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-emerald-400 cursor-pointer flex items-center justify-between transition-all"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-900 text-sm">{b.bookingNumber}</span>
                              <Badge status={b.status} size="sm" />
                            </div>
                            <p className="text-slate-600 mt-1">
                              Service: <span className="font-semibold">{b.serviceType}</span> | Travel Date: {formatDate(b.travelDate)}
                            </p>
                          </div>
                          <div className="text-right">
                            <span className="text-sm font-extrabold text-slate-900 block">{formatPKR(b.sellingPrice)}</span>
                            <span className="text-xs text-rose-600 font-semibold">Due: {formatPKR(b.remainingAmount)}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* 5. PAYMENTS TAB */}
                {activeTab === 'payments' && (
                  <div className="space-y-3">
                    {!customer.payments || customer.payments.length === 0 ? (
                      <div className="text-center py-8 text-slate-400 bg-slate-50 rounded-2xl">
                        No payments recorded for this customer yet.
                      </div>
                    ) : (
                      customer.payments.map((p: any) => (
                        <div
                          key={p.id}
                          className="p-4 rounded-2xl bg-white border border-slate-200 flex items-center justify-between"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-emerald-800 text-sm">{p.paymentNumber}</span>
                              <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-semibold">
                                {p.paymentMethod}
                              </span>
                            </div>
                            <p className="text-slate-500 mt-0.5">
                              Booking Ref: {p.bookingNumber} | Date: {formatDate(p.date)}
                            </p>
                            {p.transactionReference && (
                              <p className="text-slate-400 text-[11px] font-mono">TRX: {p.transactionReference}</p>
                            )}
                          </div>
                          <div className="text-right">
                            <span className="text-base font-extrabold text-emerald-700 block">{formatPKR(p.amount)}</span>
                            <span className="text-[10px] text-slate-400">Recv by {p.recordedBy}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* 6. RECOVERY TAB */}
                {activeTab === 'recovery' && (
                  <div className="space-y-3">
                    {!customer.recoveryFollowUps || customer.recoveryFollowUps.length === 0 ? (
                      <div className="text-center py-8 text-emerald-700 bg-emerald-50 rounded-2xl font-medium">
                        No pending recovery balances. Customer account is clear!
                      </div>
                    ) : (
                      customer.recoveryFollowUps.map((r: any) => (
                        <div
                          key={r.id}
                          className="p-4 rounded-2xl bg-rose-50/40 border border-rose-200 flex items-center justify-between"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-rose-900 text-sm">Ref #{r.bookingNumber}</span>
                              <Badge status={r.status} size="sm" />
                            </div>
                            <p className="text-slate-600 mt-1">Due Date: {formatDate(r.dueDate)}</p>
                            <p className="text-slate-500 text-[11px] italic">"{r.notes}"</p>
                          </div>
                          <div className="text-right flex flex-col items-end gap-2">
                            <span className="text-base font-extrabold text-rose-700">{formatPKR(r.pendingAmount)}</span>
                            <WhatsAppButton
                              phone={customer.phone}
                              message={`Assalam-o-Alaikum ${customer.fullName}, payment follow-up from Safir Travel regarding booking #${r.bookingNumber}. Outstanding balance of ${formatPKR(r.pendingAmount)} is due. Please clear at your earliest convenience.`}
                              label="Send Reminder"
                              size="sm"
                            />
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {customer && (
        <PrintDocumentModal
          isOpen={isPrintOpen}
          onClose={() => setIsPrintOpen(false)}
          documentType="customer-profile"
          data={customer}
          title={`Customer Ledger: ${customer.fullName}`}
        />
      )}
    </div>
  );
};
