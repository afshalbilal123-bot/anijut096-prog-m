import React, { useState, useEffect } from 'react';
import { FileSpreadsheet, Search, Filter, Printer, Download, Eye, Plus, CheckCircle2 } from 'lucide-react';
import { Invoice } from '../../types/index.ts';
import { api } from '../../lib/api.ts';
import { formatPKR, formatDate } from '../../lib/formatters.ts';
import { Badge } from '../common/Badge.tsx';
import { PrintDocumentModal } from '../print/PrintDocumentModal.tsx';
import { useNotification } from '../../context/NotificationContext.tsx';
import { useAuth } from '../../context/AuthContext.tsx';

export const InvoicesView: React.FC = () => {
  const { showToast } = useNotification();
  const { hasPermission } = useAuth();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Print modal
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [isPrintOpen, setIsPrintOpen] = useState(false);

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const data = await api.getInvoices();
      setInvoices(data);
    } catch (err: any) {
      showToast('error', 'Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  const totalInvoiced = invoices.reduce((sum, i) => sum + (i.totalAmount || 0), 0);
  const totalPaid = invoices.filter((i) => i.paymentStatus === 'Paid').reduce((sum, i) => sum + i.totalAmount, 0);
  const totalUnpaid = invoices.filter((i) => i.paymentStatus !== 'Paid').reduce((sum, i) => sum + i.totalAmount, 0);

  const filtered = invoices.filter((i) => {
    const matchesSearch =
      i.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.bookingNumber.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'All' || i.paymentStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <FileSpreadsheet className="w-6 h-6 text-teal-600" />
            <span>Tax Invoices & Billing</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Official travel invoices with NTN, GST breakdown, QR codes, and printable A4 formats.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Total Invoiced</span>
            <span className="bg-blue-100 text-blue-700 text-[10px] px-2 py-0.5 rounded-full font-bold">Total</span>
          </div>
          <div className="text-2xl font-bold text-slate-800">{formatPKR(totalInvoiced)}</div>
          <div className="text-xs text-slate-400 mt-1">{invoices.length} Invoices Generated</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Settled Invoices</span>
            <span className="bg-green-100 text-green-700 text-[10px] px-2 py-0.5 rounded-full font-bold">Paid</span>
          </div>
          <div className="text-2xl font-bold text-emerald-700">{formatPKR(totalPaid)}</div>
          <div className="text-xs text-slate-400 mt-1">Fully cleared payments</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Outstanding Invoices</span>
            <span className="bg-orange-100 text-orange-700 text-[10px] px-2 py-0.5 rounded-full font-bold">Pending</span>
          </div>
          <div className="text-2xl font-bold text-rose-700">{formatPKR(totalUnpaid)}</div>
          <div className="text-xs text-slate-400 mt-1">Pending customer settlement</div>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search Invoice #, Customer, Booking #..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500 focus:bg-white text-slate-900"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-md text-xs font-medium text-slate-700"
            >
              <option value="All">All Invoices</option>
              <option value="Paid">Paid</option>
              <option value="Partially Paid">Partially Paid</option>
              <option value="Unpaid">Unpaid</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold border-b border-slate-100">
              <tr>
                <th className="py-3 px-4">Invoice #</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Customer & Details</th>
                <th className="py-3 px-4">Booking Ref</th>
                <th className="py-3 px-4 text-right">Tax / GST</th>
                <th className="py-3 px-4 text-right">Total Amount (PKR)</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Print / View</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No invoice records found.
                  </td>
                </tr>
              ) : (
                filtered.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4 font-bold text-slate-900 font-mono">{inv.invoiceNumber}</td>
                    <td className="py-3 px-4 text-slate-600">{formatDate(inv.date)}</td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-800">{inv.customerName}</div>
                      <div className="text-[10px] text-slate-400">{inv.customerCity || 'Pakistan'}</div>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-700">{inv.bookingNumber}</td>
                    <td className="py-3 px-4 text-right text-slate-500 font-medium">
                      {formatPKR(inv.taxAmount || 0)}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-slate-900">
                      {formatPKR(inv.totalAmount)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <Badge status={inv.paymentStatus} size="sm" />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => {
                          setSelectedInvoice(inv);
                          setIsPrintOpen(true);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-teal-50 hover:bg-teal-100 text-teal-700 font-semibold text-[11px] transition-colors cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Print A4</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Printable Invoice Modal */}
      {selectedInvoice && (
        <PrintDocumentModal
          isOpen={isPrintOpen}
          onClose={() => {
            setIsPrintOpen(false);
            setSelectedInvoice(null);
          }}
          documentType="invoice"
          data={selectedInvoice}
          title={`Invoice ${selectedInvoice.invoiceNumber}`}
        />
      )}
    </div>
  );
};
