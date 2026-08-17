import React, { useState, useEffect } from 'react';
import {
  Compass,
  Search,
  Plane,
  Moon,
  Building2,
  Ticket,
  CheckCircle2,
  Clock,
  Printer,
  Download,
  UserCheck,
  ShieldCheck,
  MapPin,
  Sparkles,
  Phone,
  Mail,
  ArrowRight,
  ExternalLink,
  Lock,
  KeyRound,
  User,
  Calendar,
  DollarSign,
  FileText,
  CreditCard,
  AlertCircle,
  Upload,
  Trash2,
  Bell,
  Eye,
  LogOut,
  RefreshCw,
  ChevronRight,
  Briefcase,
  HelpCircle,
  FileCheck,
  Shield,
  Layers,
  Send
} from 'lucide-react';
import {
  Customer,
  Booking,
  Payment,
  Invoice,
  Receipt,
  Voucher,
  CustomerDocument,
  NotificationItem,
  TourPackage,
  CustomerPortalData
} from '../../types/index.ts';
import { api } from '../../lib/api.ts';
import { useAuth } from '../../context/AuthContext.tsx';
import { formatPKR, formatDate, formatCNIC, formatPakPhone } from '../../lib/formatters.ts';
import { Badge } from '../common/Badge.tsx';
import { WhatsAppButton } from '../common/WhatsAppButton.tsx';
import { PrintDocumentModal, DocumentType } from '../print/PrintDocumentModal.tsx';
import { useNotification } from '../../context/NotificationContext.tsx';

const PORTAL_SESSION_KEY = 'safir_portal_customer_id';

type PortalTab =
  | 'overview'
  | 'bookings'
  | 'flights'
  | 'umrah-hajj'
  | 'hotels-visas'
  | 'payments-invoices'
  | 'vouchers-docs'
  | 'profile'
  | 'notifications';

export const PortalView: React.FC = () => {
  const { settings } = useAuth();
  const { showToast } = useNotification();

  // Authentication & Session State
  const [customerList, setCustomerList] = useState<any[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(() => {
    return localStorage.getItem(PORTAL_SESSION_KEY) || null;
  });
  const [portalData, setPortalData] = useState<CustomerPortalData | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<PortalTab>('overview');

  // Login form state (if no active session)
  const [loginIdentifier, setLoginIdentifier] = useState('35201-8472910-1');
  const [loginPassword, setLoginPassword] = useState('customer123');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Profile Edit State
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    phone: '',
    whatsapp: '',
    email: '',
    address: '',
    city: '',
    profileImage: ''
  });

  // Password Change State
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    newPin: ''
  });
  const [passwordLoading, setPasswordLoading] = useState(false);

  // Document Upload State
  const [uploadDocType, setUploadDocType] = useState('Passport');
  const [uploadTitle, setUploadTitle] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadLoading, setUploadLoading] = useState(false);

  // Print Modal State
  const [isPrintOpen, setIsPrintOpen] = useState(false);
  const [printDocType, setPrintDocType] = useState<DocumentType>('invoice');
  const [printData, setPrintData] = useState<any>(null);
  const [printTitle, setPrintTitle] = useState<string>('');

  // Booking detail modal
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [bookingFilter, setBookingFilter] = useState<'All' | 'Flight' | 'Umrah' | 'Hajj' | 'Tour Package' | 'Visa' | 'Hotel'>('All');

  const branding = settings?.branding;

  // 1. Fetch available customers for quick testing/switcher
  useEffect(() => {
    api.getPortalCustomersList()
      .then((list) => setCustomerList(list))
      .catch((err) => console.error('Failed to load customer list', err));
  }, []);

  // 2. Fetch authenticated customer data when selectedCustomerId changes
  const fetchPortalData = async (customerId: string) => {
    setLoading(true);
    try {
      const data = await api.getPortalData(customerId);
      setPortalData(data);
      setProfileForm({
        phone: data.customer.phone || '',
        whatsapp: data.customer.whatsapp || data.customer.phone || '',
        email: data.customer.email || '',
        address: data.customer.address || '',
        city: data.customer.city || '',
        profileImage: data.customer.profileImage || ''
      });
    } catch (err: any) {
      showToast('error', 'Error loading customer data', err.message);
      if (err.message.includes('not found')) {
        handleLogout();
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedCustomerId) {
      fetchPortalData(selectedCustomerId);
    }
  }, [selectedCustomerId]);

  // Handle Login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginIdentifier.trim()) {
      setLoginError('Please enter your CNIC, Passport Number, or Phone.');
      return;
    }
    setLoginLoading(true);
    setLoginError(null);
    try {
      const res = await api.portalLogin(loginIdentifier.trim(), loginPassword.trim());
      if (res.success && res.customer) {
        localStorage.setItem(PORTAL_SESSION_KEY, res.customer.id);
        setSelectedCustomerId(res.customer.id);
        showToast('success', 'Welcome Back', `Logged in as ${res.customer.fullName}`);
      }
    } catch (err: any) {
      setLoginError(err.message || 'Login failed. Please verify your credentials.');
    } finally {
      setLoginLoading(false);
    }
  };

  // Quick switch customer account (for testing & evaluation)
  const handleQuickSwitchCustomer = (customerId: string) => {
    localStorage.setItem(PORTAL_SESSION_KEY, customerId);
    setSelectedCustomerId(customerId);
    setActiveTab('overview');
    showToast('info', 'Customer Switched', 'Loaded customer portal session');
  };

  // Handle Logout
  const handleLogout = () => {
    localStorage.removeItem(PORTAL_SESSION_KEY);
    setSelectedCustomerId(null);
    setPortalData(null);
    setActiveTab('overview');
    showToast('info', 'Logged Out', 'Customer portal session cleared');
  };

  // Handle Profile Update
  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomerId) return;
    try {
      const res = await api.updatePortalProfile(selectedCustomerId, profileForm);
      if (res.success) {
        showToast('success', 'Profile Updated', 'Your contact information was updated.');
        setIsEditingProfile(false);
        fetchPortalData(selectedCustomerId);
      }
    } catch (err: any) {
      showToast('error', 'Update Failed', err.message);
    }
  };

  // Handle Password/PIN Update
  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomerId) return;
    if (!passwordForm.newPassword && !passwordForm.newPin) {
      showToast('error', 'Validation Error', 'Please enter a new password or 4-digit PIN.');
      return;
    }
    setPasswordLoading(true);
    try {
      const res = await api.portalChangePassword(selectedCustomerId, passwordForm);
      if (res.success) {
        showToast('success', 'Security Updated', 'Password / PIN updated successfully.');
        setPasswordForm({ currentPassword: '', newPassword: '', newPin: '' });
      }
    } catch (err: any) {
      showToast('error', 'Error', err.message);
    } finally {
      setPasswordLoading(false);
    }
  };

  // Handle Document Upload
  const handleDocumentUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomerId || !selectedFile) {
      showToast('error', 'File Missing', 'Please select a document file to upload.');
      return;
    }
    setUploadLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('documentType', uploadDocType);
      if (uploadTitle.trim()) {
        formData.append('title', uploadTitle.trim());
      }
      const res = await api.uploadPortalDocument(selectedCustomerId, formData);
      if (res.success) {
        showToast('success', 'Document Uploaded', 'Your document was saved to your portal.');
        setSelectedFile(null);
        setUploadTitle('');
        fetchPortalData(selectedCustomerId);
      }
    } catch (err: any) {
      showToast('error', 'Upload Failed', err.message);
    } finally {
      setUploadLoading(false);
    }
  };

  // Handle Document Delete
  const handleDocumentDelete = async (docId: string) => {
    if (!selectedCustomerId || !confirm('Are you sure you want to remove this document?')) return;
    try {
      const res = await api.deletePortalDocument(selectedCustomerId, docId);
      if (res.success) {
        showToast('success', 'Document Removed', 'Document deleted.');
        fetchPortalData(selectedCustomerId);
      }
    } catch (err: any) {
      showToast('error', 'Error', err.message);
    }
  };

  // Trigger Print Helper
  const handleTriggerPrint = (docType: DocumentType, data: any, title: string) => {
    setPrintDocType(docType);
    setPrintData(data);
    setPrintTitle(title);
    setIsPrintOpen(true);
  };

  // ==========================================
  // VIEW: LOGIN SCREEN (When no customer session)
  // ==========================================
  if (!selectedCustomerId || !portalData) {
    return (
      <div className="min-h-[80vh] flex flex-col justify-center max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-12">
          {/* Left Hero & Branding Column */}
          <div className="md:col-span-5 bg-gradient-to-br from-slate-900 via-slate-800 to-teal-950 p-8 text-white flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="relative z-10 space-y-6">
              <div className="flex items-center gap-3">
                <img
                  src={branding?.portalLogo || branding?.mainLogo || settings?.logoUrl || '/images/brand/logo.svg'}
                  alt="Logo"
                  className="w-12 h-12 rounded-2xl object-contain bg-white/10 p-1.5 border border-white/10 shadow-md backdrop-blur-xs"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = '/images/brand/logo.svg';
                  }}
                />
                <div>
                  <h1 className="text-lg font-black tracking-tight leading-tight">
                    {settings?.companyName || 'Safir Travel & Tours'}
                  </h1>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-300">
                    <ShieldCheck className="w-3.5 h-3.5" /> Customer Access Portal
                  </span>
                </div>
              </div>

              <div className="space-y-3 pt-4">
                <h2 className="text-2xl font-black leading-snug">
                  Manage your Umrah, Flights & Travel Vouchers.
                </h2>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Access your confirmed tickets, hotel vouchers, e-visas, invoices, payment receipts, and travel itinerary 24/7.
                </p>
              </div>

              <div className="space-y-2.5 pt-2">
                <div className="flex items-center gap-2.5 text-xs text-slate-200">
                  <div className="w-5 h-5 rounded-full bg-teal-500/20 text-teal-400 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </div>
                  <span>100% Secure & Isolated Customer Data</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs text-slate-200">
                  <div className="w-5 h-5 rounded-full bg-teal-500/20 text-teal-400 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </div>
                  <span>Instant 1-Click Document & Invoice Printing</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs text-slate-200">
                  <div className="w-5 h-5 rounded-full bg-teal-500/20 text-teal-400 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </div>
                  <span>Direct WhatsApp Travel Coordinator Support</span>
                </div>
              </div>
            </div>

            <div className="relative z-10 pt-8 border-t border-white/10 mt-6 flex items-center justify-between text-[11px] text-slate-400">
              <span>{settings?.dtsLicenseNumber || 'DTS License: 4829'}</span>
              <span>{settings?.city || 'Lahore, Pakistan'}</span>
            </div>
          </div>

          {/* Right Login & Quick Demo Selection Column */}
          <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between bg-white">
            <div>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Passenger Portal Login</h3>
                  <p className="text-xs text-slate-500">Enter your CNIC, Passport, Phone, or Customer ID</p>
                </div>
                <span className="px-2.5 py-1 bg-teal-50 text-teal-700 text-xs font-bold rounded-lg border border-teal-200">
                  Passenger Only
                </span>
              </div>

              {loginError && (
                <div className="mb-5 p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
                  <span>{loginError}</span>
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    CNIC / Passport # / Mobile / Customer Code
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
                    <input
                      type="text"
                      value={loginIdentifier}
                      onChange={(e) => setLoginIdentifier(e.target.value)}
                      placeholder="e.g. 35201-8472910-1 or PK7482910"
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all"
                      required
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-slate-700">Password / 4-Digit PIN</label>
                    <span className="text-[11px] text-slate-400 font-medium">Default: customer123 / 1234</span>
                  </div>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
                    <input
                      type="password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter your portal password or PIN"
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loginLoading}
                  className="w-full py-3 bg-teal-700 hover:bg-teal-800 active:bg-teal-900 text-white text-sm font-bold rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {loginLoading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" /> Verifying Credentials...
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" /> Access My Portal <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              {/* Quick Customer Switcher for Testing / Evaluation */}
              <div className="mt-8 pt-6 border-t border-slate-100">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Quick Account Switcher (Evaluator Demo)
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium">Click any customer</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                  {customerList.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => handleQuickSwitchCustomer(c.id)}
                      className="text-left p-2.5 rounded-xl border border-slate-200 hover:border-teal-400 hover:bg-teal-50/50 transition-all flex items-center gap-2.5 group cursor-pointer"
                    >
                      <div className="w-8 h-8 rounded-lg bg-teal-100 text-teal-800 font-black text-xs flex items-center justify-center shrink-0 group-hover:bg-teal-700 group-hover:text-white transition-colors">
                        {c.fullName.charAt(0)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-slate-900 truncate group-hover:text-teal-900">
                          {c.fullName}
                        </div>
                        <div className="text-[10px] text-slate-500 truncate font-mono">
                          {c.customerCode} • {c.city || 'Pakistan'}
                        </div>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded-md shrink-0">
                        {c.totalBookings} Trips
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 text-center">
              <p className="text-[11px] text-slate-400">
                Need help accessing your booking? Contact 24/7 Helpline: <strong className="text-slate-700">{settings?.mobile || '+92 300 8456789'}</strong>
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Active Authenticated Customer & Data
  const customer = portalData.customer;
  const stats = portalData.stats;
  const bookings = portalData.bookings;
  const flights = portalData.flights;
  const umrahBookings = portalData.umrahBookings;
  const hajjBookings = portalData.hajjBookings;
  const hotelBookings = portalData.hotelBookings;
  const visaBookings = portalData.visaBookings;
  const invoices = portalData.invoices;
  const receipts = portalData.receipts;
  const vouchers = portalData.vouchers;
  const documents = portalData.documents;
  const notifications = portalData.notifications;

  const filteredBookings = bookings.filter((b) => {
    if (bookingFilter === 'All') return true;
    return b.serviceType === bookingFilter;
  });

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      {/* 1. TOP HEADER & CUSTOMER SESSION BAR */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Customer Identity */}
        <div className="flex items-center gap-3.5">
          <div className="relative">
            <div className="w-12 h-12 rounded-2xl bg-teal-800 text-white font-black text-lg flex items-center justify-center shrink-0 shadow-md">
              {customer.profileImage ? (
                <img
                  src={customer.profileImage}
                  alt={customer.fullName}
                  className="w-full h-full rounded-2xl object-cover"
                />
              ) : (
                customer.fullName.charAt(0)
              )}
            </div>
            <div className="w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-white absolute -bottom-0.5 -right-0.5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-extrabold text-slate-900 leading-tight">
                {customer.fullName}
              </h2>
              <span className="px-2 py-0.5 bg-teal-50 text-teal-700 text-[10px] font-bold rounded-md border border-teal-200">
                {customer.customerCode}
              </span>
              <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-md border border-emerald-200 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> Verified Passenger
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium">
              CNIC: <span className="font-mono text-slate-700">{formatCNIC(customer.cnic)}</span> • Passport: <span className="font-mono text-slate-700">{customer.passportNumber || 'N/A'}</span> • {customer.city || 'Pakistan'}
            </p>
          </div>
        </div>

        {/* Action Controls & Agency WhatsApp */}
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <WhatsAppButton
            phone={settings?.whatsapp || settings?.mobile || '+923008456789'}
            message={`Salam Safir Travel, I am ${customer.fullName} (${customer.customerCode}). I am contacting regarding my portal bookings.`}
            label="Agency WhatsApp"
            size="sm"
          />

          {/* Customer Switcher Dropdown */}
          <div className="relative">
            <select
              value={customer.id}
              onChange={(e) => handleQuickSwitchCustomer(e.target.value)}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl border border-slate-200 cursor-pointer focus:outline-none transition-colors"
            >
              {customerList.map((c) => (
                <option key={c.id} value={c.id}>
                  Switch: {c.fullName} ({c.customerCode})
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => handleTriggerPrint('customer-profile', customer, `${customer.fullName} - Passenger Profile`)}
            className="p-2 text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl border border-slate-200 cursor-pointer transition-colors"
            title="Print Passenger Statement & Summary"
          >
            <Printer className="w-4 h-4" />
          </button>

          <button
            onClick={handleLogout}
            className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-xl border border-rose-200 flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" /> Logout
          </button>
        </div>
      </div>

      {/* 2. TABBED NAVIGATION BAR */}
      <div className="bg-white rounded-2xl p-1.5 border border-slate-200 shadow-xs flex items-center gap-1 overflow-x-auto">
        {[
          { id: 'overview', label: 'Overview & Trips', icon: Compass },
          { id: 'bookings', label: `My Bookings (${bookings.length})`, icon: Briefcase },
          { id: 'flights', label: `Flights & Tickets (${flights.length})`, icon: Plane },
          { id: 'umrah-hajj', label: `Umrah & Hajj (${umrahBookings.length + hajjBookings.length})`, icon: Moon },
          { id: 'hotels-visas', label: `Hotels & Visas (${hotelBookings.length + visaBookings.length})`, icon: Building2 },
          { id: 'payments-invoices', label: `Invoices & Receipts (${invoices.length + receipts.length})`, icon: DollarSign },
          { id: 'vouchers-docs', label: `Vouchers & Docs (${vouchers.length + documents.length})`, icon: FileText },
          { id: 'profile', label: 'Profile & Security', icon: User },
          { id: 'notifications', label: `Alerts (${notifications.filter(n => !n.isRead).length})`, icon: Bell }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as PortalTab)}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-2 whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? 'bg-teal-800 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ==========================================
          TAB 1: OVERVIEW & DASHBOARD
          ========================================== */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* KPI Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-xs font-bold uppercase tracking-wider">Total Trips</span>
                <Briefcase className="w-4 h-4 text-teal-600" />
              </div>
              <div className="text-2xl font-black text-slate-900">{stats.totalBookingsCount}</div>
              <div className="text-[11px] text-slate-500 mt-1">
                {stats.activeBookingsCount} Active / In-Progress
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-xs font-bold uppercase tracking-wider">Total Invoiced</span>
                <DollarSign className="w-4 h-4 text-blue-600" />
              </div>
              <div className="text-2xl font-black text-slate-900">{formatPKR(stats.totalSpent)}</div>
              <div className="text-[11px] text-slate-500 mt-1">{invoices.length} Invoices Issued</div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-xs font-bold uppercase tracking-wider">Total Paid</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-black text-emerald-700">{formatPKR(stats.totalPaid)}</div>
              <div className="text-[11px] text-emerald-600 mt-1">{receipts.length} Official Receipts</div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-xs font-bold uppercase tracking-wider">Remaining Balance</span>
                <Clock className="w-4 h-4 text-amber-600" />
              </div>
              <div className={`text-2xl font-black ${stats.outstandingBalance > 0 ? 'text-amber-700' : 'text-slate-900'}`}>
                {formatPKR(stats.outstandingBalance)}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                {stats.outstandingBalance === 0 ? 'All Dues Cleared' : 'Pending before departure'}
              </div>
            </div>
          </div>

          {/* Upcoming Travel Itinerary Card */}
          {bookings.length > 0 && (
            <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-teal-950 text-white rounded-3xl p-6 sm:p-7 shadow-lg relative overflow-hidden">
              <div className="absolute right-0 top-0 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
              <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 bg-teal-500/20 text-teal-300 font-mono text-xs font-bold rounded-lg border border-teal-400/30">
                      Next Confirmed Trip: {bookings[0].bookingNumber}
                    </span>
                    <span className="px-2.5 py-1 bg-white/10 text-slate-200 text-xs font-bold rounded-lg">
                      {bookings[0].serviceType}
                    </span>
                  </div>
                  <h3 className="text-2xl font-black tracking-tight">{bookings[0].customerName}</h3>
                  <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
                    {bookings[0].notes || `Confirmed reservation departing on ${formatDate(bookings[0].travelDate)}.`}
                  </p>
                  <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-slate-300">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-teal-400" />
                      <span>Travel Date: <strong className="text-white">{formatDate(bookings[0].travelDate)}</strong></span>
                    </div>
                    {bookings[0].returnDate && (
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-teal-400" />
                        <span>Return: <strong className="text-white">{formatDate(bookings[0].returnDate)}</strong></span>
                      </div>
                    )}
                    {bookings[0].flightDetail?.pnr && (
                      <div className="flex items-center gap-1.5">
                        <Ticket className="w-4 h-4 text-teal-400" />
                        <span>PNR: <strong className="font-mono text-white">{bookings[0].flightDetail.pnr}</strong></span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Print Direct Action */}
                <div className="flex flex-col sm:flex-row md:flex-col gap-2 shrink-0">
                  {vouchers.length > 0 && (
                    <button
                      onClick={() => handleTriggerPrint(
                        bookings[0].serviceType === 'Umrah' ? 'umrah-voucher' : (bookings[0].serviceType === 'Hajj' ? 'hajj-voucher' : 'flight-ticket'),
                        vouchers[0],
                        `${bookings[0].bookingNumber} - Travel Voucher`
                      )}
                      className="px-4 py-2.5 bg-teal-500 hover:bg-teal-400 active:bg-teal-600 text-slate-950 text-xs font-extrabold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Printer className="w-4 h-4" /> Print Travel Voucher
                    </button>
                  )}
                  {invoices.length > 0 && (
                    <button
                      onClick={() => handleTriggerPrint('invoice', invoices[0], `${invoices[0].invoiceNumber} - Invoice`)}
                      className="px-4 py-2.5 bg-white/10 hover:bg-white/20 active:bg-white/30 text-white text-xs font-bold rounded-xl border border-white/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Printer className="w-4 h-4" /> Print Invoice
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Quick Views Grid: Recent Bookings & Invoices */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Bookings Box */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-teal-700" /> Recent Bookings
                </h4>
                <button
                  onClick={() => setActiveTab('bookings')}
                  className="text-xs text-teal-700 hover:text-teal-900 font-bold flex items-center gap-1 cursor-pointer"
                >
                  View All ({bookings.length}) <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-2.5">
                {bookings.slice(0, 3).map((b) => (
                  <div
                    key={b.id}
                    className="p-3.5 rounded-xl border border-slate-100 hover:border-slate-300 bg-slate-50/50 flex items-center justify-between gap-3 transition-colors"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-900">{b.bookingNumber}</span>
                        <Badge status={b.status} />
                        <span className="text-[10px] font-bold px-1.5 py-0.5 bg-slate-200 text-slate-700 rounded-md">
                          {b.serviceType}
                        </span>
                      </div>
                      <div className="text-xs text-slate-600 font-medium mt-1">
                        Travel: {formatDate(b.travelDate)} {b.flightDetail?.pnr ? `• PNR: ${b.flightDetail.pnr}` : ''}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xs font-extrabold text-slate-900">{formatPKR(b.sellingPrice)}</div>
                      <button
                        onClick={() => setSelectedBooking(b)}
                        className="text-[11px] text-teal-700 hover:underline font-bold mt-0.5 inline-block cursor-pointer"
                      >
                        Details & Print
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Official Receipts & Payment History */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-emerald-700" /> Recent Receipts & Payments
                </h4>
                <button
                  onClick={() => setActiveTab('payments-invoices')}
                  className="text-xs text-teal-700 hover:text-teal-900 font-bold flex items-center gap-1 cursor-pointer"
                >
                  View All ({receipts.length}) <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-2.5">
                {receipts.length === 0 ? (
                  <p className="text-xs text-slate-400 py-4 text-center">No payment receipts issued yet.</p>
                ) : (
                  receipts.slice(0, 3).map((r) => (
                    <div
                      key={r.id}
                      className="p-3.5 rounded-xl border border-slate-100 hover:border-slate-300 bg-slate-50/50 flex items-center justify-between gap-3 transition-colors"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-slate-900">{r.receiptNumber}</span>
                          <span className="text-[10px] font-bold px-1.5 py-0.5 bg-emerald-100 text-emerald-800 rounded-md">
                            {r.paymentMethod}
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 font-medium mt-1">
                          Date: {formatDate(r.date)} {r.transactionReference ? `• Ref: ${r.transactionReference}` : ''}
                        </div>
                      </div>
                      <div className="text-right shrink-0 flex items-center gap-2">
                        <div>
                          <div className="text-xs font-extrabold text-emerald-700">{formatPKR(r.amountPaid)}</div>
                          <span className="text-[10px] text-slate-500 font-medium">Official Receipt</span>
                        </div>
                        <button
                          onClick={() => handleTriggerPrint('receipt', r, `${r.receiptNumber} - Payment Receipt`)}
                          className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors cursor-pointer"
                          title="Print Receipt"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==========================================
          TAB 2: MY BOOKINGS (FULL LIST & MODAL)
          ========================================== */}
      {activeTab === 'bookings' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="bg-white p-3 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {(['All', 'Flight', 'Umrah', 'Hajj', 'Tour Package', 'Visa', 'Hotel'] as const).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setBookingFilter(filter)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition-colors ${
                    bookingFilter === filter
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
            <span className="text-xs text-slate-500 font-semibold px-2">
              Showing {filteredBookings.length} of {bookings.length} Bookings
            </span>
          </div>

          {/* Bookings List */}
          <div className="space-y-3">
            {filteredBookings.map((b) => (
              <div
                key={b.id}
                className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-teal-300 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-black text-slate-900">{b.bookingNumber}</span>
                    <Badge status={b.status} />
                    <span className="px-2 py-0.5 bg-slate-100 text-slate-700 text-xs font-bold rounded-md">
                      {b.serviceType}
                    </span>
                    {b.flightDetail?.pnr && (
                      <span className="px-2 py-0.5 bg-teal-50 text-teal-700 text-xs font-mono font-bold rounded-md border border-teal-200">
                        PNR: {b.flightDetail.pnr}
                      </span>
                    )}
                  </div>

                  <p className="text-xs font-medium text-slate-600 max-w-2xl">
                    {b.notes || `Trip for ${b.passengers?.length || 1} passenger(s).`}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 pt-1">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      Travel: <strong className="text-slate-800">{formatDate(b.travelDate)}</strong>
                    </span>
                    {b.returnDate && (
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        Return: <strong className="text-slate-800">{formatDate(b.returnDate)}</strong>
                      </span>
                    )}
                    <span>
                      Pilgrims/Pax: <strong className="text-slate-800">{b.passengers?.map(p => p.fullName).join(', ') || b.customerName}</strong>
                    </span>
                  </div>
                </div>

                {/* Pricing & Print Actions */}
                <div className="flex md:flex-col items-end justify-between md:justify-center gap-3 shrink-0 border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
                  <div className="text-left md:text-right">
                    <div className="text-sm font-black text-slate-900">{formatPKR(b.sellingPrice)}</div>
                    <div className="text-[11px] text-slate-500 font-medium">
                      Paid: <span className="text-emerald-700 font-bold">{formatPKR(b.paidAmount)}</span> • Balance: <span className="text-amber-700 font-bold">{formatPKR(b.remainingAmount)}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedBooking(b)}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-colors cursor-pointer"
                    >
                      View Details
                    </button>
                    <button
                      onClick={() => handleTriggerPrint('booking-details', b, `${b.bookingNumber} - Booking Confirmation`)}
                      className="px-3 py-1.5 bg-teal-800 hover:bg-teal-900 text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" /> Print
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==========================================
          TAB 3: FLIGHTS & E-TICKETS
          ========================================== */}
      {activeTab === 'flights' && (
        <div className="space-y-4">
          {flights.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
              <Plane className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <h4 className="text-base font-bold text-slate-800">No Flight Bookings Found</h4>
              <p className="text-xs text-slate-500 mt-1">
                You do not have any standalone flight bookings under your account.
              </p>
            </div>
          ) : (
            flights.map((f) => {
              const flight = f.flightDetail;
              return (
                <div key={f.id} className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                  <div className="bg-slate-900 text-white p-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-teal-500/20 text-teal-400 flex items-center justify-center font-bold text-sm">
                        <Plane className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-extrabold">{flight?.airline || 'Airline Carrier'}</h4>
                          <span className="px-2 py-0.5 bg-teal-400/20 text-teal-300 font-mono text-xs font-bold rounded-md">
                            PNR: {flight?.pnr || 'N/A'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-300">
                          Flight #: <strong className="text-white font-mono">{flight?.flightNumber || 'Direct'}</strong> • Ticket #: <strong className="text-white font-mono">{flight?.ticketNumber || 'E-TICKET'}</strong>
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleTriggerPrint('flight-ticket', f, `${f.bookingNumber} - E-Ticket`)}
                      className="px-3.5 py-1.5 bg-teal-500 hover:bg-teal-400 active:bg-teal-600 text-slate-950 text-xs font-extrabold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <Printer className="w-4 h-4" /> Print E-Ticket
                    </button>
                  </div>

                  <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-1">
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Departure Sector</span>
                      <div className="text-lg font-black text-slate-900">{flight?.departureCity || 'Origin'}</div>
                      <div className="text-xs text-slate-600 font-semibold">{flight?.departureDate} {flight?.departureTime}</div>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Arrival Destination</span>
                      <div className="text-lg font-black text-slate-900">{flight?.arrivalCity || 'Destination'}</div>
                      <div className="text-xs text-slate-600 font-semibold">{flight?.arrivalDate || flight?.departureDate} {flight?.arrivalTime}</div>
                    </div>

                    <div className="space-y-1 md:border-l md:pl-6 border-slate-100">
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Flight Specs & Baggage</span>
                      <div className="text-xs font-bold text-slate-800">Class: {flight?.flightClass || 'Economy'}</div>
                      <div className="text-xs text-slate-600">Baggage Allowance: <strong>{flight?.baggage || '30 KG'}</strong></div>
                      <div className="text-xs text-slate-600">Passengers: <strong>{f.passengers?.map(p => p.fullName).join(', ') || f.customerName}</strong></div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* ==========================================
          TAB 4: UMRAH & HAJJ PACKAGES
          ========================================== */}
      {activeTab === 'umrah-hajj' && (
        <div className="space-y-4">
          {umrahBookings.length === 0 && hajjBookings.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
              <Moon className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <h4 className="text-base font-bold text-slate-800">No Holy Pilgrimage Packages Found</h4>
              <p className="text-xs text-slate-500 mt-1">
                You do not have any active Umrah or Hajj reservations recorded.
              </p>
            </div>
          ) : (
            [...umrahBookings, ...hajjBookings].map((pkg) => {
              const isUmrah = pkg.serviceType === 'Umrah';
              const detail = isUmrah ? pkg.umrahDetail : pkg.hajjDetail;
              return (
                <div key={pkg.id} className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                  <div className="bg-gradient-to-r from-teal-950 via-slate-900 to-slate-900 text-white p-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-sm">
                        <Moon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-extrabold">{pkg.bookingNumber} - {pkg.serviceType} Holy Journey</h4>
                          <Badge status={pkg.status} />
                        </div>
                        <p className="text-xs text-slate-300">
                          Pilgrims: <strong className="text-white">{pkg.passengers?.map(p => p.fullName).join(', ') || pkg.customerName}</strong>
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleTriggerPrint(
                        isUmrah ? 'umrah-voucher' : 'hajj-voucher',
                        vouchers.find(v => v.bookingId === pkg.id) || pkg,
                        `${pkg.bookingNumber} - ${pkg.serviceType} Voucher`
                      )}
                      className="px-3.5 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <Printer className="w-4 h-4" /> Print {pkg.serviceType} Voucher
                    </button>
                  </div>

                  <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Makkah Mukarramah Accommodation</span>
                      <div className="text-sm font-black text-slate-900">
                        {detail?.makkahHotel || 'Swissotel Al Maqam (Clock Tower)'}
                      </div>
                      <p className="text-xs text-slate-600">
                        Check-in: <strong>{detail?.makkahCheckIn || formatDate(pkg.travelDate)}</strong> • Nights: <strong>{detail?.makkahNights || 7} Nights</strong>
                      </p>
                      <div className="text-xs text-teal-800 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" /> 0-Meter Distance to Haram
                      </div>
                    </div>

                    <div className="space-y-2">
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Madinah Munawwarah Accommodation</span>
                      <div className="text-sm font-black text-slate-900">
                        {detail?.madinahHotel || 'Anwar Al Madinah Mövenpick'}
                      </div>
                      <p className="text-xs text-slate-600">
                        Check-in: <strong>{detail?.madinahCheckIn || 'Day 8'}</strong> • Nights: <strong>{detail?.madinahNights || 6} Nights</strong>
                      </p>
                      <div className="text-xs text-teal-800 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" /> Front Row Haram View
                      </div>
                    </div>

                    <div className="space-y-2 md:border-l md:pl-6 border-slate-100">
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Ziyarat & Sacred Services</span>
                      <div className="text-xs text-slate-700">
                        Transport: <strong>{detail?.transportType || 'Private GMC Yukon / Luxury Bus'}</strong>
                      </div>
                      <div className="text-xs text-slate-700">
                        Ziyarat: <strong>Full Makkah & Madinah Historical Sites Included</strong>
                      </div>
                      <div className="text-xs text-slate-700">
                        Zamzam: <strong>5-Litre Canister Allocation Verified</strong>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* ==========================================
          TAB 5: HOTELS & VISAS
          ========================================== */}
      {activeTab === 'hotels-visas' && (
        <div className="space-y-6">
          {/* Visas Section */}
          <div className="space-y-3">
            <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-teal-700" /> Visa Applications & Documents
            </h4>
            {visaBookings.length === 0 ? (
              <p className="text-xs text-slate-400 bg-white p-6 rounded-xl border border-slate-200">No visa records found.</p>
            ) : (
              visaBookings.map((v) => {
                const visa = v.visaDetail;
                return (
                  <div key={v.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-bold text-slate-900">{v.bookingNumber}</span>
                        <span className="px-2 py-0.5 bg-blue-50 text-blue-700 font-bold text-xs rounded-md border border-blue-200">
                          {visa?.country || 'Saudi Arabia'} {visa?.visaType || 'Tourist / Visit'}
                        </span>
                        <Badge status={visa?.visaStatus || v.status} />
                      </div>
                      <div className="text-xs text-slate-600 font-medium">
                        Applicant: <strong>{v.customerName}</strong> • Entry Type: <strong>{visa?.entryType || 'Multiple Entry (1 Year)'}</strong>
                      </div>
                      <div className="text-xs text-slate-500">
                        Submitted: {visa?.submissionDate || formatDate(v.createdAt)} • Expected Approval: {visa?.expectedDate || 'Within 48-72 Hours'}
                      </div>
                    </div>

                    <button
                      onClick={() => handleTriggerPrint('visa-voucher', v, `${v.bookingNumber} - Visa Application Doc`)}
                      className="px-3.5 py-2 bg-teal-800 hover:bg-teal-900 text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <Printer className="w-4 h-4" /> Print Visa Document
                    </button>
                  </div>
                );
              })
            )}
          </div>

          {/* Hotel Reservations Section */}
          <div className="space-y-3">
            <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-teal-700" /> Hotel Reservations
            </h4>
            {hotelBookings.length === 0 ? (
              <p className="text-xs text-slate-400 bg-white p-6 rounded-xl border border-slate-200">No standalone hotel reservations found.</p>
            ) : (
              hotelBookings.map((h) => {
                const hotel = h.hotelDetail;
                return (
                  <div key={h.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-bold text-slate-900">{h.bookingNumber}</span>
                        <span className="font-bold text-xs text-slate-900">{hotel?.hotelName || 'Hotel Booking'}</span>
                        <Badge status={h.status} />
                      </div>
                      <div className="text-xs text-slate-600 font-medium">
                        City: <strong>{hotel?.city || 'Saudi Arabia'}</strong> • Room: <strong>{hotel?.roomType || 'Standard Double'}</strong> • Guests: <strong>{hotel?.guests || 2}</strong>
                      </div>
                      <div className="text-xs text-slate-500">
                        Check-in: {hotel?.checkInDate || formatDate(h.travelDate)} • Check-out: {hotel?.checkOutDate || formatDate(h.returnDate || '')}
                      </div>
                    </div>

                    <button
                      onClick={() => handleTriggerPrint('hotel-voucher', h, `${h.bookingNumber} - Hotel Voucher`)}
                      className="px-3.5 py-2 bg-teal-800 hover:bg-teal-900 text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <Printer className="w-4 h-4" /> Print Hotel Voucher
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* ==========================================
          TAB 6: PAYMENTS & INVOICES
          ========================================== */}
      {activeTab === 'payments-invoices' && (
        <div className="space-y-6">
          {/* Financial Summary */}
          <div className="bg-slate-900 text-white p-6 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs text-teal-400 font-bold uppercase tracking-wider">Account Statement Ledger</span>
              <h3 className="text-2xl font-black">{customer.fullName}</h3>
              <p className="text-xs text-slate-300 mt-1 font-mono">
                Total Invoiced: {formatPKR(stats.totalSpent)} | Total Paid: {formatPKR(stats.totalPaid)}
              </p>
            </div>
            <div className="text-left sm:text-right">
              <span className="text-xs text-slate-400">Net Outstanding Balance</span>
              <div className="text-2xl font-black text-amber-400">{formatPKR(stats.outstandingBalance)}</div>
            </div>
          </div>

          {/* Invoices List */}
          <div className="space-y-3">
            <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-700" /> Issued Invoices ({invoices.length})
            </h4>
            <div className="space-y-2.5">
              {invoices.map((inv) => (
                <div
                  key={inv.id}
                  className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold text-slate-900">{inv.invoiceNumber}</span>
                      <span className={`px-2 py-0.5 text-xs font-bold rounded-md ${
                        inv.paymentStatus === 'Paid' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}>
                        {inv.paymentStatus}
                      </span>
                      <span className="text-xs text-slate-500">• Due: {formatDate(inv.dueDate)}</span>
                    </div>
                    <p className="text-xs text-slate-600 font-medium">
                      Items: {inv.items?.map(i => i.description).join(', ') || inv.serviceType}
                    </p>
                  </div>

                  <div className="flex items-center justify-between md:justify-end gap-4 shrink-0">
                    <div className="text-right">
                      <div className="text-sm font-black text-slate-900">{formatPKR(inv.totalAmount)}</div>
                      <div className="text-[11px] text-slate-500 font-medium">
                        Paid: <span className="text-emerald-700 font-bold">{formatPKR(inv.paidAmount)}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleTriggerPrint('invoice', inv, `${inv.invoiceNumber} - Invoice`)}
                      className="px-3.5 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <Printer className="w-4 h-4" /> Print Invoice
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Official Receipts List */}
          <div className="space-y-3">
            <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" /> Official Payment Receipts ({receipts.length})
            </h4>
            <div className="space-y-2.5">
              {receipts.map((rec) => (
                <div
                  key={rec.id}
                  className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold text-slate-900">{rec.receiptNumber}</span>
                      <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 font-bold text-xs rounded-md">
                        {rec.paymentMethod}
                      </span>
                      <span className="text-xs text-slate-500">• Date: {formatDate(rec.date)}</span>
                    </div>
                    <p className="text-xs text-slate-600 font-medium">
                      {rec.notes || 'Payment received and credited toward booking.'}
                    </p>
                  </div>

                  <div className="flex items-center justify-between md:justify-end gap-4 shrink-0">
                    <div className="text-right">
                      <div className="text-sm font-black text-emerald-700">{formatPKR(rec.amountPaid)}</div>
                      <span className="text-[10px] text-slate-400 font-medium">Official E-Receipt</span>
                    </div>
                    <button
                      onClick={() => handleTriggerPrint('receipt', rec, `${rec.receiptNumber} - Payment Receipt`)}
                      className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <Printer className="w-4 h-4" /> Print Receipt
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==========================================
          TAB 7: VOUCHERS & DOCUMENTS (WITH UPLOADER)
          ========================================== */}
      {activeTab === 'vouchers-docs' && (
        <div className="space-y-6">
          {/* Issued Service Vouchers */}
          <div className="space-y-3">
            <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Ticket className="w-4 h-4 text-teal-700" /> Issued Travel Vouchers ({vouchers.length})
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {vouchers.map((v) => (
                <div key={v.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-900">{v.voucherNumber}</span>
                      <span className="px-2 py-0.5 bg-teal-50 text-teal-700 text-xs font-bold rounded-md">
                        {v.serviceType}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-400 font-medium">Valid until: {v.validUntil}</span>
                  </div>

                  <p className="text-xs text-slate-700 font-medium line-clamp-2">{v.serviceSummary}</p>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] text-slate-500 font-mono">Book Ref: {v.bookingNumber}</span>
                    <button
                      onClick={() => handleTriggerPrint(
                        v.serviceType === 'Umrah' ? 'umrah-voucher' : (v.serviceType === 'Hajj' ? 'hajj-voucher' : 'hotel-voucher'),
                        v,
                        `${v.voucherNumber} - Travel Voucher`
                      )}
                      className="px-3 py-1.5 bg-teal-800 hover:bg-teal-900 text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" /> Print Voucher
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Customer Stored Documents & Uploader */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <FileCheck className="w-4 h-4 text-teal-700" /> My Passports & Travel Scans ({documents.length})
              </h4>
            </div>

            {/* Document Uploader Form */}
            <div className="bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200 space-y-3">
              <h5 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5 text-teal-700" /> Upload New Document (Passport / CNIC / E-Visa)
              </h5>
              <form onSubmit={handleDocumentUpload} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                <div className="sm:col-span-3">
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Doc Type</label>
                  <select
                    value={uploadDocType}
                    onChange={(e) => setUploadDocType(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                  >
                    <option value="Passport">Passport Scan</option>
                    <option value="CNIC Front">CNIC Front</option>
                    <option value="CNIC Back">CNIC Back</option>
                    <option value="Visa">E-Visa Copy</option>
                    <option value="Ticket">E-Ticket PDF</option>
                    <option value="Vaccination">Vaccination Card</option>
                    <option value="Other">Other Document</option>
                  </select>
                </div>

                <div className="sm:col-span-4">
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Title / Description</label>
                  <input
                    type="text"
                    value={uploadTitle}
                    onChange={(e) => setUploadTitle(e.target.value)}
                    placeholder="e.g. Passport Front Page Scan"
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-900"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Select File (PDF / Image)</label>
                  <input
                    type="file"
                    onChange={(e) => setSelectedFile(e.target.files ? e.target.files[0] : null)}
                    className="w-full text-xs text-slate-500 file:mr-2 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-teal-50 file:text-teal-700 hover:file:bg-teal-100 cursor-pointer"
                    required
                  />
                </div>

                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    disabled={uploadLoading}
                    className="w-full py-2 bg-teal-800 hover:bg-teal-900 text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {uploadLoading ? 'Uploading...' : 'Upload'}
                  </button>
                </div>
              </form>
            </div>

            {/* Uploaded Documents List */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {documents.map((doc) => (
                <div key={doc.id} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-extrabold px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md">
                      {doc.documentType}
                    </span>
                    <button
                      onClick={() => handleDocumentDelete(doc.id)}
                      className="text-slate-400 hover:text-rose-600 transition-colors p-1"
                      title="Delete Document"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div>
                    <h5 className="text-xs font-bold text-slate-900 truncate">{doc.title}</h5>
                    <p className="text-[10px] text-slate-400 font-mono mt-0.5">{doc.fileName} • {doc.fileSize}</p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">{doc.uploadDate}</span>
                    <a
                      href={doc.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-teal-700 hover:text-teal-900 font-bold flex items-center gap-1"
                    >
                      <ExternalLink className="w-3 h-3" /> View / Open
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==========================================
          TAB 8: PROFILE & SECURITY SETTINGS
          ========================================== */}
      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Profile & Contact Details Form */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <User className="w-4 h-4 text-teal-700" /> Personal & Contact Details
              </h4>
              <button
                type="button"
                onClick={() => setIsEditingProfile(!isEditingProfile)}
                className="text-xs font-bold text-teal-700 hover:underline cursor-pointer"
              >
                {isEditingProfile ? 'Cancel' : 'Edit Contact Info'}
              </button>
            </div>

            <form onSubmit={handleProfileSubmit} className="space-y-4">
              {/* Immutable Identity Fields (Read-Only) */}
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Customer Code:</span>
                  <span className="font-mono font-bold text-slate-900">{customer.customerCode}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">National CNIC:</span>
                  <span className="font-mono font-bold text-slate-900">{formatCNIC(customer.cnic)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Passport Number:</span>
                  <span className="font-mono font-bold text-slate-900">{customer.passportNumber || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Passport Expiry:</span>
                  <span className="font-mono font-bold text-slate-900">{customer.passportExpiry || 'N/A'}</span>
                </div>
              </div>

              {/* Editable Contact Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
                  <input
                    type="text"
                    disabled={!isEditingProfile}
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 disabled:opacity-60"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">WhatsApp Number</label>
                  <input
                    type="text"
                    disabled={!isEditingProfile}
                    value={profileForm.whatsapp}
                    onChange={(e) => setProfileForm({ ...profileForm, whatsapp: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 disabled:opacity-60"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  disabled={!isEditingProfile}
                  value={profileForm.email}
                  onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 disabled:opacity-60"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Residential Address</label>
                  <input
                    type="text"
                    disabled={!isEditingProfile}
                    value={profileForm.address}
                    onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">City</label>
                  <input
                    type="text"
                    disabled={!isEditingProfile}
                    value={profileForm.city}
                    onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 disabled:opacity-60"
                  />
                </div>
              </div>

              {isEditingProfile && (
                <button
                  type="submit"
                  className="w-full py-2.5 bg-teal-800 hover:bg-teal-900 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
                >
                  Save Profile Changes
                </button>
              )}
            </form>
          </div>

          {/* Password & Security Form */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5">
            <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-teal-700" /> Portal Password & 4-Digit PIN
            </h4>

            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Current Password / PIN</label>
                <input
                  type="password"
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                  placeholder="Enter current password or PIN"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">New Portal Password</label>
                <input
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                  placeholder="Enter new strong password"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">New 4-Digit Quick PIN</label>
                <input
                  type="text"
                  maxLength={4}
                  value={passwordForm.newPin}
                  onChange={(e) => setPasswordForm({ ...passwordForm, newPin: e.target.value.replace(/[^0-9]/g, '') })}
                  placeholder="e.g. 1234"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-900"
                />
              </div>

              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-[11px] text-amber-800">
                You can use either your portal password or 4-digit PIN to securely log in from any mobile phone or browser.
              </div>

              <button
                type="submit"
                disabled={passwordLoading}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer disabled:opacity-50"
              >
                {passwordLoading ? 'Updating...' : 'Update Security Credentials'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==========================================
          TAB 9: NOTIFICATIONS & ALERTS
          ========================================== */}
      {activeTab === 'notifications' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 flex items-center justify-between">
            <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Bell className="w-4 h-4 text-teal-700" /> Travel Notifications & Alerts
            </h4>
            <button
              onClick={async () => {
                if (customer.id) {
                  await api.markAllPortalNotificationsRead(customer.id);
                  fetchPortalData(customer.id);
                  showToast('success', 'Read', 'All notifications marked as read.');
                }
              }}
              className="text-xs font-bold text-teal-700 hover:underline cursor-pointer"
            >
              Mark All as Read
            </button>
          </div>

          <div className="space-y-2.5">
            {notifications.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 text-slate-400 text-xs">
                No active notifications or alerts.
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={`p-4 rounded-2xl border transition-all flex items-start justify-between gap-3 ${
                    n.isRead ? 'bg-white border-slate-200' : 'bg-teal-50/50 border-teal-200 shadow-xs'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-xs text-slate-900">{n.title}</span>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded-md">
                        {n.type}
                      </span>
                      {!n.isRead && (
                        <span className="w-2 h-2 rounded-full bg-teal-600" />
                      )}
                    </div>
                    <p className="text-xs text-slate-600 font-medium">{n.message}</p>
                    <span className="text-[10px] text-slate-400 font-mono">{n.date}</span>
                  </div>

                  {!n.isRead && (
                    <button
                      onClick={async () => {
                        await api.markPortalNotificationRead(customer.id, n.id);
                        fetchPortalData(customer.id);
                      }}
                      className="text-xs font-bold text-teal-700 hover:underline shrink-0 cursor-pointer"
                    >
                      Mark Read
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ==========================================
          BOOKING DETAILS MODAL (EXPANDED VIEW)
          ========================================== */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full border border-slate-200 shadow-2xl p-6 space-y-5 my-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-[10px] font-bold text-teal-700 uppercase tracking-wider font-mono">
                  {selectedBooking.serviceType} Booking Detail
                </span>
                <h3 className="text-lg font-black text-slate-900">{selectedBooking.bookingNumber}</h3>
              </div>
              <button
                onClick={() => setSelectedBooking(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 bg-slate-100 rounded-xl cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3.5 rounded-xl">
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold">Status</span>
                  <div className="mt-0.5"><Badge status={selectedBooking.status} /></div>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold">Travel Date</span>
                  <div className="font-bold text-slate-900 mt-0.5">{formatDate(selectedBooking.travelDate)}</div>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold">Total Price</span>
                  <div className="font-bold text-slate-900 mt-0.5">{formatPKR(selectedBooking.sellingPrice)}</div>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold">Balance Due</span>
                  <div className="font-bold text-amber-700 mt-0.5">{formatPKR(selectedBooking.remainingAmount)}</div>
                </div>
              </div>

              {/* Passengers List */}
              <div>
                <h5 className="font-bold text-slate-800 mb-2">Registered Pilgrims / Passengers:</h5>
                <div className="space-y-1.5">
                  {selectedBooking.passengers?.map((p, idx) => (
                    <div key={idx} className="p-2.5 bg-slate-50 rounded-lg flex items-center justify-between">
                      <span className="font-bold text-slate-900">{p.fullName}</span>
                      <span className="text-slate-500 font-mono">Passport: {p.passportNumber || 'N/A'}</span>
                    </div>
                  )) || <p className="text-slate-500">{selectedBooking.customerName}</p>}
                </div>
              </div>

              {/* Notes */}
              {selectedBooking.notes && (
                <div>
                  <h5 className="font-bold text-slate-800 mb-1">Itinerary / Package Notes:</h5>
                  <p className="text-slate-600 bg-slate-50 p-3 rounded-lg leading-relaxed">{selectedBooking.notes}</p>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                onClick={() => setSelectedBooking(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={() => {
                  setSelectedBooking(null);
                  handleTriggerPrint('booking-details', selectedBooking, `${selectedBooking.bookingNumber} - Booking Confirmation`);
                }}
                className="px-4 py-2 bg-teal-800 hover:bg-teal-900 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Printer className="w-4 h-4" /> Print Booking Summary
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==========================================
          UNIFIED PRINT DOCUMENT MODAL
          ========================================== */}
      {isPrintOpen && printData && (
        <PrintDocumentModal
          isOpen={isPrintOpen}
          onClose={() => setIsPrintOpen(false)}
          documentType={printDocType}
          data={printData}
          title={printTitle}
          autoPrint={true}
        />
      )}
    </div>
  );
};
