import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  DollarSign,
  CalendarCheck,
  Users,
  Moon,
  Plane,
  FileCheck,
  RotateCcw,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  Building,
  CreditCard,
  Printer,
  Sparkles,
  ArrowRight,
  Compass,
  Palette
} from 'lucide-react';
import { api } from '../../lib/api.ts';
import { useAuth } from '../../context/AuthContext.tsx';
import { formatPKR, formatDate, formatCNIC, formatPakPhone } from '../../lib/formatters.ts';
import { Badge } from '../common/Badge.tsx';
import { WhatsAppButton } from '../common/WhatsAppButton.tsx';
import { Booking, Customer, PaymentRecoveryItem } from '../../types/index.ts';

interface DashboardViewProps {
  onNavigateTab: (tab: string) => void;
  onOpenNewBooking: () => void;
  onOpenNewPayment: () => void;
  onInspectBooking: (id: string) => void;
  onInspectCustomer: (id: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onNavigateTab,
  onOpenNewBooking,
  onOpenNewPayment,
  onInspectBooking,
  onInspectCustomer
}) => {
  const { settings, currentUser } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [recentBookings, setRecentBookings] = useState<Booking[]>([]);
  const [recentCustomers, setRecentCustomers] = useState<Customer[]>([]);
  const [recoveries, setRecoveries] = useState<PaymentRecoveryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [dashStats, bks, custs, recs] = await Promise.all([
        api.getDashboardStats(),
        api.getBookings(),
        api.getCustomers(),
        api.getRecoveryItems()
      ]);
      setStats(dashStats);
      setRecentBookings(bks.slice(0, 6));
      setRecentCustomers(custs.slice(0, 5));
      setRecoveries(recs.filter((r) => r.followUpStatus !== 'Recovered').slice(0, 4));
    } catch (e) {
      console.error('Failed to load dashboard data', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-xs font-semibold text-slate-500">Loading Dashboard Metrics...</p>
        </div>
      </div>
    );
  }

  const s = stats || {
    totalRevenue: 0,
    totalReceived: 0,
    totalPendingRecovery: 0,
    totalExpenses: 0,
    netProfit: 0,
    totalBookingsCount: 0,
    activePilgrimsCount: 0,
    totalCustomersCount: 0,
    serviceBreakdown: { Umrah: 0, Hajj: 0, Flight: 0, Visa: 0, Hotel: 0, Transport: 0, 'Tour Package': 0 },
    recentSales: []
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <span>Operational Dashboard</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time Pakistani travel agency metrics, bookings, bank balances, and recovery follow-ups.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {currentUser?.role === 'Super Admin' && (
            <button
              onClick={() => onNavigateTab('branding')}
              className="flex items-center gap-1.5 border border-teal-200 bg-teal-50 hover:bg-teal-100 text-teal-800 px-3 py-2 rounded-md font-semibold text-xs shadow-xs transition-colors cursor-pointer"
              title="Open Branding Studio"
            >
              <Palette className="w-3.5 h-3.5 text-teal-600" />
              <span>Branding Studio</span>
            </button>
          )}
          <button
            onClick={onOpenNewBooking}
            className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-md font-medium text-xs shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Booking</span>
          </button>
          <button
            onClick={onOpenNewPayment}
            className="flex items-center gap-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 px-4 py-2 rounded-md font-medium text-xs shadow-sm transition-colors cursor-pointer"
          >
            <CreditCard className="w-4 h-4 text-teal-600" />
            <span>Receive Payment</span>
          </button>
        </div>
      </div>

      {/* Dynamic Agency Visual Banner */}
      <div className="relative rounded-2xl overflow-hidden shadow-sm border border-slate-200 bg-gradient-to-r from-slate-950 via-slate-900 to-teal-950 text-white">
        <div className="absolute inset-0 z-0 opacity-25">
          <img
            src={settings?.branding?.dashboardBanner || '/images/packages/umrah-luxury.svg'}
            alt="Agency Operations Banner"
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = '/images/packages/umrah-luxury.svg';
            }}
          />
        </div>

        <div className="relative z-10 p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-teal-500/20 text-teal-300 border border-teal-500/30">
                <Sparkles className="w-3 h-3 text-teal-400" />
                {settings?.companyName || 'Safir Travel & Tours'}
              </span>
              <span className="text-slate-400 text-xs">•</span>
              <span className="text-slate-300 text-xs font-mono">DTS #{settings?.dtsLicenseNumber || 'DTS-LHR-4829'}</span>
            </div>
            <h2 className="text-lg sm:text-xl md:text-2xl font-bold tracking-tight text-white font-heading">
              {settings?.branding?.dashboardBannerTitle || 'Welcome to Safir Travel & Tours Operations Hub'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">
              {settings?.branding?.dashboardBannerSubtitle || 'Premier Umrah, Hajj & International Air Ticketing CRM Platform for Pakistan'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={() => onNavigateTab('umrah')}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs shadow-sm transition-transform active:scale-95 cursor-pointer"
            >
              <Moon className="w-3.5 h-3.5" />
              <span>Umrah Groups</span>
            </button>
            <button
              onClick={() => onNavigateTab('flights')}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-medium text-xs border border-white/20 backdrop-blur-xs transition-colors cursor-pointer"
            >
              <Plane className="w-3.5 h-3.5 text-teal-300" />
              <span>Air Ticketing</span>
            </button>
            <button
              onClick={() => onNavigateTab('packages')}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-medium text-xs border border-white/20 backdrop-blur-xs transition-colors cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5 text-teal-300" />
              <span>Tour Packages</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Stat Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Bookings Sales */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Total Sales Volume</span>
            <span className="bg-green-100 text-green-700 text-[10px] px-2 py-0.5 rounded-full font-bold">
              +14.2%
            </span>
          </div>
          <div className="text-2xl font-bold text-slate-800">{formatPKR(s.totalRevenue)}</div>
          <div className="text-xs text-slate-400 mt-1">{s.totalBookingsCount} Total Bookings Recorded</div>
        </div>

        {/* Total Collected */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Collected in Banks/Cash</span>
            <span className="bg-teal-100 text-teal-700 text-[10px] px-2 py-0.5 rounded-full font-bold">
              Verified
            </span>
          </div>
          <div className="text-2xl font-bold text-slate-800">{formatPKR(s.totalReceived)}</div>
          <div className="text-xs text-slate-400 mt-1">Meezan, HBL & Cash in Hand</div>
        </div>

        {/* Pending Receivables / Recovery */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Payment Recovery Due</span>
            <span className="bg-orange-100 text-orange-700 text-[10px] px-2 py-0.5 rounded-full font-bold">
              Action Req.
            </span>
          </div>
          <div className="text-2xl font-bold text-slate-800">{formatPKR(s.totalPendingRecovery)}</div>
          <div className="text-xs text-slate-400 mt-1 flex items-center justify-between">
            <span>Pending from Pilgrims</span>
            <button
              onClick={() => onNavigateTab('recovery')}
              className="text-teal-600 font-bold hover:underline cursor-pointer"
            >
              View List
            </button>
          </div>
        </div>

        {/* Estimated Gross Profit */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Agency Net Profit</span>
            <span className="bg-blue-100 text-blue-700 text-[10px] px-2 py-0.5 rounded-full font-bold">
              Net
            </span>
          </div>
          <div className="text-2xl font-bold text-slate-800">{formatPKR(s.netProfit)}</div>
          <div className="text-xs text-slate-400 mt-1">After PKR {formatPKR(s.totalExpenses)} Expenses</div>
        </div>
      </div>

      {/* Service Distribution Summary Chips */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {[
          { label: 'Umrah Pilgrims', count: s.serviceBreakdown?.Umrah || 0, icon: Moon, tab: 'umrah' },
          { label: 'Hajj Groups', count: s.serviceBreakdown?.Hajj || 0, icon: Users, tab: 'hajj' },
          { label: 'Flights Booked', count: s.serviceBreakdown?.Flight || 0, icon: Plane, tab: 'flights' },
          { label: 'Hotel Bookings', count: s.serviceBreakdown?.Hotel || 0, icon: Building, tab: 'hotels' },
          { label: 'Visas Processed', count: s.serviceBreakdown?.Visa || 0, icon: FileCheck, tab: 'visas' },
          { label: 'Transport Fleet', count: s.serviceBreakdown?.Transport || 0, icon: Clock, tab: 'transport' },
          { label: 'Tour Packages', count: s.serviceBreakdown?.['Tour Package'] || 0, icon: CalendarCheck, tab: 'packages' },
        ].map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={idx}
              onClick={() => onNavigateTab(item.tab)}
              className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm hover:border-teal-500 transition-colors cursor-pointer text-center flex flex-col items-center justify-center group"
            >
              <Icon className="w-5 h-5 mb-1 text-slate-500 group-hover:text-teal-600 transition-colors" />
              <span className="text-lg font-bold text-slate-800">{item.count}</span>
              <span className="text-[11px] font-medium text-slate-500 truncate w-full">{item.label}</span>
            </div>
          );
        })}
      </div>

      {/* Main Split Layout: Table (flex-[2]) and Quick Actions (flex-1) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Recent Bookings Table */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-slate-800">Recent Bookings</h3>
            <button
              onClick={() => onNavigateTab('bookings')}
              className="text-xs text-teal-600 font-bold hover:underline uppercase tracking-tight cursor-pointer"
            >
              View All Records &rarr;
            </button>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4">Booking #</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Service</th>
                  <th className="py-3 px-4">Travel Date</th>
                  <th className="py-3 px-4 text-right">Selling (PKR)</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentBookings.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      No bookings recorded yet.
                    </td>
                  </tr>
                ) : (
                  recentBookings.map((b) => (
                    <tr
                      key={b.id}
                      onClick={() => onInspectBooking(b.id)}
                      className="hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <td className="py-3 px-4 font-bold text-slate-900">{b.bookingNumber}</td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-800">{b.customerName}</div>
                        <div className="text-[10px] text-slate-400">{formatPakPhone(b.customerPhone)}</div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-medium text-slate-700">{b.serviceType}</span>
                        {b.flightDetail?.pnr && (
                          <span className="block text-[10px] text-teal-600 font-mono">PNR: {b.flightDetail.pnr}</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-600">{formatDate(b.travelDate)}</td>
                      <td className="py-3 px-4 text-right font-bold text-slate-800">
                        {formatPKR(b.sellingPrice)}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <Badge status={b.status} size="sm" />
                      </td>
                      <td className="py-3 px-4 text-right">
                        <span className="text-teal-600 font-bold hover:underline">Inspect</span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right 1 Col: Quick Actions & Recovery */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col">
          <div className="p-5 border-b border-slate-100">
            <h3 className="font-bold text-slate-800">Quick Actions</h3>
          </div>

          <div className="p-5 grid grid-cols-2 gap-3">
            <button
              onClick={onOpenNewPayment}
              className="flex flex-col items-center justify-center gap-2 p-4 border border-slate-100 rounded-lg hover:bg-slate-50 transition-colors group cursor-pointer"
            >
              <div className="w-10 h-10 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center group-hover:bg-teal-600 group-hover:text-white transition-colors">
                <CreditCard className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold text-slate-700">Receive Cash</span>
            </button>

            <button
              onClick={onOpenNewBooking}
              className="flex flex-col items-center justify-center gap-2 p-4 border border-slate-100 rounded-lg hover:bg-slate-50 transition-colors group cursor-pointer"
            >
              <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
                <Plane className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold text-slate-700">Issue Ticket</span>
            </button>

            <button
              onClick={() => onNavigateTab('umrah')}
              className="flex flex-col items-center justify-center gap-2 p-4 border border-slate-100 rounded-lg hover:bg-slate-50 transition-colors group cursor-pointer"
            >
              <div className="w-10 h-10 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center group-hover:bg-orange-600 group-hover:text-white transition-colors">
                <Moon className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold text-slate-700">Umrah Voucher</span>
            </button>

            <button
              onClick={() => onNavigateTab('customers')}
              className="flex flex-col items-center justify-center gap-2 p-4 border border-slate-100 rounded-lg hover:bg-slate-50 transition-colors group cursor-pointer"
            >
              <div className="w-10 h-10 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center group-hover:bg-purple-600 group-hover:text-white transition-colors">
                <Users className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold text-slate-700">Add Customer</span>
            </button>
          </div>

          {/* Recovery Status Card */}
          <div className="mt-auto p-5 border-t border-slate-100 bg-slate-50 rounded-b-xl">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase mb-2">
              <span>Payment Recovery</span>
              <span className="text-teal-600">
                {recoveries.length > 0 ? `${recoveries.length} Pending` : 'All Recovered'}
              </span>
            </div>
            <div className="w-full bg-slate-200 h-1.5 rounded-full mb-3">
              <div
                className="bg-teal-500 h-full rounded-full transition-all"
                style={{
                  width: `${Math.min(
                    100,
                    Math.round(
                      (s.totalReceived / (s.totalRevenue || 1)) * 100
                    )
                  )}%`
                }}
              ></div>
            </div>

            <div className="space-y-2">
              {recoveries.slice(0, 2).map((r) => (
                <div
                  key={r.id}
                  className="bg-white p-2.5 rounded-lg border border-slate-200/80 flex items-center justify-between text-xs"
                >
                  <div className="min-w-0 pr-2">
                    <p className="font-bold text-slate-900 truncate">{r.customerName}</p>
                    <p className="text-[10px] text-slate-400">Due: {formatDate(r.dueDate)}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-bold text-rose-600">{formatPKR(r.remainingAmount || (r as any).pendingAmount)}</span>
                    <WhatsAppButton
                      phone={r.customerPhone}
                      message={`Assalam-o-Alaikum ${r.customerName}, friendly reminder regarding outstanding payment of ${formatPKR(r.remainingAmount || (r as any).pendingAmount)} for booking #${r.bookingNumber}.`}
                      size="sm"
                      label="Remind"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Promotional & Seasonal Campaigns Grid */}
      {settings?.branding?.dashboardPromos && settings.branding.dashboardPromos.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-teal-600" />
              <span>Active Seasonal Campaigns & Featured Packages</span>
            </h3>
            {currentUser?.role === 'Super Admin' && (
              <button
                onClick={() => onNavigateTab('branding')}
                className="text-xs font-semibold text-teal-600 hover:text-teal-700 flex items-center gap-1 cursor-pointer"
              >
                <span>Manage Campaigns</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {settings.branding.dashboardPromos.map((promo, idx) => (
              <div
                key={promo.id || idx}
                className="group relative bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="relative aspect-[16/8] bg-slate-900/5 overflow-hidden">
                  <img
                    src={promo.imageUrl || '/images/packages/umrah-luxury.svg'}
                    alt={promo.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = '/images/packages/umrah-luxury.svg';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent flex items-end p-3.5">
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-teal-500 text-slate-950 shadow-xs">
                      {promo.badge || promo.tag || 'Special Offer'}
                    </span>
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 group-hover:text-teal-700 transition-colors">
                      {promo.title}
                    </h4>
                    {promo.subtitle && (
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                        {promo.subtitle}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] font-medium text-slate-400">
                      {promo.tag || 'Live Campaign'}
                    </span>
                    <button
                      onClick={() => onNavigateTab(promo.linkTab || 'packages')}
                      className="inline-flex items-center gap-1 text-xs font-bold text-teal-600 group-hover:text-teal-700 transition-colors cursor-pointer"
                    >
                      <span>{promo.buttonText || 'Explore'}</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
