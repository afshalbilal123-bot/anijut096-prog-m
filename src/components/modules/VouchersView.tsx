import React, { useState, useEffect } from 'react';
import { Ticket, Search, Filter, Printer, Download, Moon, Hotel, Car, Plane, Compass } from 'lucide-react';
import { Voucher } from '../../types/index.ts';
import { api } from '../../lib/api.ts';
import { formatDate } from '../../lib/formatters.ts';
import { PrintDocumentModal } from '../print/PrintDocumentModal.tsx';
import { useNotification } from '../../context/NotificationContext.tsx';
import { useAuth } from '../../context/AuthContext.tsx';

export const VouchersView: React.FC = () => {
  const { showToast } = useNotification();
  const { hasPermission } = useAuth();
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');

  // Print modal
  const [selectedVoucher, setSelectedVoucher] = useState<Voucher | null>(null);
  const [isPrintOpen, setIsPrintOpen] = useState(false);

  const fetchVouchers = async () => {
    setLoading(true);
    try {
      const data = await api.getVouchers();
      setVouchers(data);
    } catch (err: any) {
      showToast('error', 'Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVouchers();
  }, []);

  const filtered = vouchers.filter((v) => {
    const matchesSearch =
      v.voucherNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.bookingNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (v.serviceDetails && v.serviceDetails.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesType = typeFilter === 'All' || v.voucherType === typeFilter;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Ticket className="w-6 h-6 text-teal-600" />
            <span>Travel Vouchers & Booking Confirmations</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Makkah/Madinah hotel check-in vouchers, Saudi transport passes, ziyarat tokens, and flight confirmation slips.
          </p>
        </div>
      </div>

      {/* Vouchers Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search Voucher #, Customer, Service..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500 focus:bg-white text-slate-900"
              />
            </div>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-md text-xs font-medium text-slate-700"
            >
              <option value="All">All Voucher Types</option>
              <option value="Hotel Voucher">Hotel Voucher</option>
              <option value="Umrah Voucher">Umrah Voucher</option>
              <option value="Transport Voucher">Transport Voucher</option>
              <option value="Flight Voucher">Flight Voucher</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold border-b border-slate-100">
              <tr>
                <th className="py-3 px-4">Voucher #</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Date Issued</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Booking Ref</th>
                <th className="py-3 px-4">Details / Accommodation</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Print Voucher</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No voucher records found.
                  </td>
                </tr>
              ) : (
                filtered.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4 font-bold text-slate-900 font-mono">{v.voucherNumber}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-teal-50 text-teal-700">
                        {v.voucherType}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{formatDate(v.issuedDate)}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{v.customerName}</td>
                    <td className="py-3 px-4 font-mono text-slate-700">{v.bookingNumber}</td>
                    <td className="py-3 px-4 max-w-sm truncate text-slate-600">
                      {v.serviceDetails || 'Confirmed Travel Services'}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-green-100 text-green-700 uppercase">
                        {v.status || 'Active'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => {
                          setSelectedVoucher(v);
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

      {/* Printable Voucher Modal */}
      {selectedVoucher && (
        <PrintDocumentModal
          isOpen={isPrintOpen}
          onClose={() => {
            setIsPrintOpen(false);
            setSelectedVoucher(null);
          }}
          documentType={
            selectedVoucher.voucherType === 'Hotel Voucher'
              ? 'hotel-voucher'
              : selectedVoucher.voucherType === 'Transport Voucher'
              ? 'transport-voucher'
              : 'umrah-voucher'
          }
          data={selectedVoucher}
          title={`Voucher ${selectedVoucher.voucherNumber}`}
        />
      )}
    </div>
  );
};
