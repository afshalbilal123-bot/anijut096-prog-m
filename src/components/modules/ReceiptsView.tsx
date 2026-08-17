import React, { useState, useEffect } from 'react';
import { Receipt as ReceiptIcon, Search, Filter, Printer, Download, Plus, DollarSign, CreditCard } from 'lucide-react';
import { Receipt } from '../../types/index.ts';
import { api } from '../../lib/api.ts';
import { formatPKR, formatDate } from '../../lib/formatters.ts';
import { PrintDocumentModal } from '../print/PrintDocumentModal.tsx';
import { useNotification } from '../../context/NotificationContext.tsx';
import { useAuth } from '../../context/AuthContext.tsx';

export const ReceiptsView: React.FC = () => {
  const { showToast } = useNotification();
  const { hasPermission } = useAuth();
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [methodFilter, setMethodFilter] = useState('All');

  // Print modal
  const [selectedReceipt, setSelectedReceipt] = useState<Receipt | null>(null);
  const [isPrintOpen, setIsPrintOpen] = useState(false);

  const fetchReceipts = async () => {
    setLoading(true);
    try {
      const data = await api.getReceipts();
      setReceipts(data);
    } catch (err: any) {
      showToast('error', 'Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReceipts();
  }, []);

  const totalReceiptsAmount = receipts.reduce((sum, r) => sum + (r.amount || 0), 0);

  const filtered = receipts.filter((r) => {
    const matchesSearch =
      r.receiptNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.bookingNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (r.transactionReference && r.transactionReference.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesMethod = methodFilter === 'All' || r.paymentMethod === methodFilter;
    return matchesSearch && matchesMethod;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <ReceiptIcon className="w-6 h-6 text-teal-600" />
            <span>Money Receipts (E-Sanad)</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Official customer payment receipts with transaction references and printable voucher slips.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Total Received</span>
            <span className="bg-green-100 text-green-700 text-[10px] px-2 py-0.5 rounded-full font-bold">Inflow</span>
          </div>
          <div className="text-2xl font-bold text-slate-800">{formatPKR(totalReceiptsAmount)}</div>
          <div className="text-xs text-slate-400 mt-1">{receipts.length} Payment Receipts Issued</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Bank Receipts</span>
            <span className="bg-blue-100 text-blue-700 text-[10px] px-2 py-0.5 rounded-full font-bold">Banks</span>
          </div>
          <div className="text-2xl font-bold text-slate-800">
            {formatPKR(
              receipts
                .filter((r) => r.paymentMethod?.includes('Bank') || r.paymentMethod?.includes('Meezan') || r.paymentMethod?.includes('HBL'))
                .reduce((sum, r) => sum + r.amount, 0)
            )}
          </div>
          <div className="text-xs text-slate-400 mt-1">Direct Bank Transfers</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Cash & Wallets</span>
            <span className="bg-teal-100 text-teal-700 text-[10px] px-2 py-0.5 rounded-full font-bold">Instant</span>
          </div>
          <div className="text-2xl font-bold text-slate-800">
            {formatPKR(
              receipts
                .filter((r) => r.paymentMethod === 'Cash' || r.paymentMethod === 'JazzCash' || r.paymentMethod === 'Easypaisa')
                .reduce((sum, r) => sum + r.amount, 0)
            )}
          </div>
          <div className="text-xs text-slate-400 mt-1">Cash Desk & Mobile Wallets</div>
        </div>
      </div>

      {/* Receipts Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search Receipt #, Customer, Ref..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500 focus:bg-white text-slate-900"
              />
            </div>
            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-md text-xs font-medium text-slate-700"
            >
              <option value="All">All Payment Modes</option>
              <option value="Cash">Cash</option>
              <option value="Meezan Bank">Meezan Bank</option>
              <option value="HBL">HBL</option>
              <option value="JazzCash">JazzCash</option>
              <option value="Easypaisa">Easypaisa</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Cheque">Cheque</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold border-b border-slate-100">
              <tr>
                <th className="py-3 px-4">Receipt #</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Booking Ref</th>
                <th className="py-3 px-4">Payment Method / Account</th>
                <th className="py-3 px-4">Tx Reference #</th>
                <th className="py-3 px-4 text-right">Amount (PKR)</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No receipt records found.
                  </td>
                </tr>
              ) : (
                filtered.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4 font-bold text-slate-900 font-mono">{r.receiptNumber}</td>
                    <td className="py-3 px-4 text-slate-600">{formatDate(r.date)}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{r.customerName}</td>
                    <td className="py-3 px-4 font-mono text-slate-700">{r.bookingNumber}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                        {r.paymentMethod}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-500">{r.transactionReference || '-'}</td>
                    <td className="py-3 px-4 text-right font-bold text-emerald-700">
                      {formatPKR(r.amount)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => {
                          setSelectedReceipt(r);
                          setIsPrintOpen(true);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-teal-50 hover:bg-teal-100 text-teal-700 font-semibold text-[11px] transition-colors cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Print Receipt</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Printable Receipt Modal */}
      {selectedReceipt && (
        <PrintDocumentModal
          isOpen={isPrintOpen}
          onClose={() => {
            setIsPrintOpen(false);
            setSelectedReceipt(null);
          }}
          documentType="receipt"
          data={selectedReceipt}
          title={`Receipt ${selectedReceipt.receiptNumber}`}
        />
      )}
    </div>
  );
};
