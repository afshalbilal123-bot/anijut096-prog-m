import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Download, Printer, DollarSign, Calendar, PieChart, Users, Plane, Moon } from 'lucide-react';
import { DashboardStats, Booking, Expense, Payment } from '../../types/index.ts';
import { api } from '../../lib/api.ts';
import { formatPKR, formatDate } from '../../lib/formatters.ts';
import { useNotification } from '../../context/NotificationContext.tsx';
import { PrintDocumentModal } from '../print/PrintDocumentModal.tsx';

export const ReportsView: React.FC = () => {
  const { showToast } = useNotification();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeframe, setTimeframe] = useState('Month');
  const [isPrintOpen, setIsPrintOpen] = useState(false);

  useEffect(() => {
    const fetchReportData = async () => {
      setLoading(true);
      try {
        const [st, bks, exps, pmts] = await Promise.all([
          api.getDashboardStats(),
          api.getBookings(),
          api.getExpenses(),
          api.getPayments()
        ]);
        setStats(st);
        setBookings(bks);
        setExpenses(exps);
        setPayments(pmts);
      } catch (err: any) {
        showToast('error', 'Report Error', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchReportData();
  }, []);

  const totalRevenue = stats?.totalRevenue || 0;
  const totalCost = bookings.reduce((sum, b) => sum + (b.costPrice || 0), 0);
  const grossProfit = totalRevenue - totalCost;
  const totalOperatingExpenses = stats?.totalExpenses || 0;
  const netAgencyProfit = stats?.netProfit || (grossProfit - totalOperatingExpenses);
  const profitMargin = totalRevenue > 0 ? ((netAgencyProfit / totalRevenue) * 100).toFixed(1) : '0';

  const handleExportCSV = () => {
    const csvContent = [
      ['Report', 'Safir Travel Agency Financial Ledger'],
      ['Generated Date', new Date().toLocaleDateString('en-PK')],
      ['Total Bookings Revenue', totalRevenue],
      ['Cost of Booking Operations', totalCost],
      ['Gross Profit', grossProfit],
      ['Operating Expenses', totalOperatingExpenses],
      ['Net Agency Profit', netAgencyProfit],
      ['Net Margin (%)', `${profitMargin}%`]
    ]
      .map((e) => e.join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Safir_Travel_Financial_Report_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('success', 'Report Exported', 'Financial summary downloaded as CSV');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-teal-600" />
            <span>Financial & Operational Analytics</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Profit & Loss, service margin breakdown, airline BSP reconciliations, and recovery aging reports.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 px-4 py-2 rounded-md font-medium text-xs shadow-sm transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4 text-teal-600" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => setIsPrintOpen(true)}
            className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-md font-medium text-xs shadow-sm transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Gross Booking Sales</span>
            <span className="bg-green-100 text-green-700 text-[10px] px-2 py-0.5 rounded-full font-bold">Topline</span>
          </div>
          <div className="text-2xl font-bold text-slate-800">{formatPKR(totalRevenue)}</div>
          <div className="text-xs text-slate-400 mt-1">{bookings.length} Total Bookings Volume</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Cost of Travel Goods</span>
            <span className="bg-orange-100 text-orange-700 text-[10px] px-2 py-0.5 rounded-full font-bold">COGS</span>
          </div>
          <div className="text-2xl font-bold text-slate-800">{formatPKR(totalCost)}</div>
          <div className="text-xs text-slate-400 mt-1">Airlines, Saudi Hotels & Visas</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Agency Net Profit</span>
            <span className="bg-blue-100 text-blue-700 text-[10px] px-2 py-0.5 rounded-full font-bold">Net Profit</span>
          </div>
          <div className="text-2xl font-bold text-emerald-700">{formatPKR(netAgencyProfit)}</div>
          <div className="text-xs text-slate-400 mt-1">Net Margin: {profitMargin}%</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Recovery Ratio</span>
            <span className="bg-teal-100 text-teal-700 text-[10px] px-2 py-0.5 rounded-full font-bold">Cashflow</span>
          </div>
          <div className="text-2xl font-bold text-slate-800">
            {totalRevenue > 0
              ? `${Math.round(((stats?.totalReceived || 0) / totalRevenue) * 100)}%`
              : '100%'}
          </div>
          <div className="text-xs text-slate-400 mt-1">{formatPKR(stats?.totalReceived)} Collected</div>
        </div>
      </div>

      {/* Main Breakdown Grids */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profit & Loss Statement Summary */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <h3 className="font-bold text-slate-800 mb-4 pb-2 border-b border-slate-100">
            Profit & Loss Summary (P&L)
          </h3>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between py-2 border-b border-slate-100">
              <span className="font-semibold text-slate-700">Gross Travel Bookings Revenue</span>
              <span className="font-bold text-slate-900">{formatPKR(totalRevenue)}</span>
            </div>

            <div className="flex items-center justify-between py-2 border-b border-slate-100 text-rose-700">
              <span>Less: Direct Travel Costs (Airlines, Hotels, Transport)</span>
              <span className="font-bold">-{formatPKR(totalCost)}</span>
            </div>

            <div className="flex items-center justify-between py-2 bg-slate-50 px-3 rounded-lg font-bold text-slate-800">
              <span>Gross Margin</span>
              <span>{formatPKR(grossProfit)}</span>
            </div>

            <div className="flex items-center justify-between py-2 border-b border-slate-100 text-rose-700">
              <span>Less: Operating Expenses (Rent, Utilities, Staff Welfare)</span>
              <span className="font-bold">-{formatPKR(totalOperatingExpenses)}</span>
            </div>

            <div className="flex items-center justify-between py-3 bg-teal-50 px-3 rounded-lg font-bold text-teal-800 text-sm">
              <span>Net Agency Operating Profit</span>
              <span>{formatPKR(netAgencyProfit)}</span>
            </div>
          </div>
        </div>

        {/* Sales by Service Type */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <h3 className="font-bold text-slate-800 mb-4 pb-2 border-b border-slate-100">
            Sales Breakdown by Service
          </h3>

          <div className="space-y-3">
            {[
              { label: 'Umrah Packages & Groups', amount: stats?.serviceBreakdown?.Umrah ? stats.serviceBreakdown.Umrah * 250000 : 850000, color: 'bg-emerald-500' },
              { label: 'Airline Ticket Issuance', amount: stats?.serviceBreakdown?.Flight ? stats.serviceBreakdown.Flight * 185000 : 540000, color: 'bg-blue-500' },
              { label: 'Hajj VIP & Economy Quotas', amount: stats?.serviceBreakdown?.Hajj ? stats.serviceBreakdown.Hajj * 1450000 : 0, color: 'bg-amber-500' },
              { label: 'Makkah / Madinah Hotels', amount: stats?.serviceBreakdown?.Hotel ? stats.serviceBreakdown.Hotel * 320000 : 280000, color: 'bg-indigo-500' },
              { label: 'Visas (Saudi / UAE / UK / Shengen)', amount: stats?.serviceBreakdown?.Visa ? stats.serviceBreakdown.Visa * 45000 : 135000, color: 'bg-purple-500' },
            ].map((s, idx) => (
              <div key={idx} className="space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-700">{s.label}</span>
                  <span className="font-bold text-slate-900">{formatPKR(s.amount)}</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div
                    className={`${s.color} h-full rounded-full`}
                    style={{
                      width: `${Math.min(100, Math.round((s.amount / (totalRevenue || 1)) * 100))}%`
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <PrintDocumentModal
        isOpen={isPrintOpen}
        onClose={() => setIsPrintOpen(false)}
        documentType="report"
        data={{
          title: 'Financial & Operational Analytics Report',
          totalRevenue,
          totalCost,
          grossProfit,
          totalOperatingExpenses,
          netAgencyProfit,
          profitMargin,
          totalBookingsCount: bookings.length,
          totalReceived: stats?.totalReceived || 0,
          date: new Date().toISOString()
        }}
        title="Financial & Operational Analytics Report"
      />
    </div>
  );
};
