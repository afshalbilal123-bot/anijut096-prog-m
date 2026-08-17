import React, { useState, useEffect } from 'react';
import { RotateCcw, Search, Filter, Phone, MessageSquare, CheckCircle2, Clock, AlertTriangle, Send, DollarSign, Calendar, ExternalLink } from 'lucide-react';
import { PaymentRecoveryItem } from '../../types/index.ts';
import { api } from '../../lib/api.ts';
import { formatPKR, formatDate, formatPakPhone } from '../../lib/formatters.ts';
import { WhatsAppButton } from '../common/WhatsAppButton.tsx';
import { Badge } from '../common/Badge.tsx';
import { Modal } from '../common/Modal.tsx';
import { useNotification } from '../../context/NotificationContext.tsx';
import { useAuth } from '../../context/AuthContext.tsx';

export const RecoveryView: React.FC = () => {
  const { showToast } = useNotification();
  const { hasPermission } = useAuth();
  const [items, setItems] = useState<PaymentRecoveryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Follow-up Log Modal
  const [selectedItem, setSelectedItem] = useState<PaymentRecoveryItem | null>(null);
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [logNotes, setLogNotes] = useState('');
  const [newStatus, setNewStatus] = useState<any>('Promised');
  const [newDueDate, setNewDueDate] = useState('');

  const fetchRecoveryItems = async () => {
    setLoading(true);
    try {
      const data = await api.getPaymentRecoveryList();
      setItems(data);
    } catch (err: any) {
      showToast('error', 'Error', err.message || 'Failed to load recovery items');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecoveryItems();
  }, []);

  const totalOutstanding = items
    .filter((i) => i.status !== 'Recovered')
    .reduce((sum, i) => sum + (i.pendingAmount || 0), 0);

  const overdueCount = items.filter((i) => i.status === 'Overdue').length;
  const promisedCount = items.filter((i) => i.status === 'Promised').length;
  const recoveredCount = items.filter((i) => i.status === 'Recovered').length;

  const handleSaveFollowup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;

    try {
      await api.updatePaymentRecoveryItem(selectedItem.id, {
        notes: logNotes || selectedItem.notes,
        status: newStatus,
        dueDate: newDueDate || selectedItem.dueDate
      });
      showToast('success', 'Follow-up Saved', `Updated follow-up for ${selectedItem.customerName}`);
      setIsLogModalOpen(false);
      fetchRecoveryItems();
    } catch (err: any) {
      showToast('error', 'Update Failed', err.message);
    }
  };

  const filtered = items.filter((i) => {
    const matchesSearch =
      i.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.bookingNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.customerPhone.includes(searchTerm);

    const matchesStatus = statusFilter === 'All' || i.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <RotateCcw className="w-6 h-6 text-rose-600" />
            <span>Payment Recovery & Receivables</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Follow up with Umrah pilgrims, corporate clients, and group leaders on pending remaining balances.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Total Pending Recovery</span>
            <span className="bg-rose-100 text-rose-700 text-[10px] px-2 py-0.5 rounded-full font-bold">
              Receivables
            </span>
          </div>
          <div className="text-2xl font-bold text-rose-700">{formatPKR(totalOutstanding)}</div>
          <div className="text-xs text-slate-400 mt-1">Across all unpaid travel bookings</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Overdue Accounts</span>
            <span className="bg-red-100 text-red-700 text-[10px] px-2 py-0.5 rounded-full font-bold">
              Urgent
            </span>
          </div>
          <div className="text-2xl font-bold text-slate-800">{overdueCount} Accounts</div>
          <div className="text-xs text-slate-400 mt-1">Passed promised settlement date</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Promised Commitments</span>
            <span className="bg-blue-100 text-blue-700 text-[10px] px-2 py-0.5 rounded-full font-bold">
              Follow-up
            </span>
          </div>
          <div className="text-2xl font-bold text-slate-800">{promisedCount} Commitments</div>
          <div className="text-xs text-slate-400 mt-1">Customer promised payment this week</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Recovered This Month</span>
            <span className="bg-green-100 text-green-700 text-[10px] px-2 py-0.5 rounded-full font-bold">
              Recovered
            </span>
          </div>
          <div className="text-2xl font-bold text-slate-800">{recoveredCount} Settled</div>
          <div className="text-xs text-slate-400 mt-1">Fully paid and closed ledgers</div>
        </div>
      </div>

      {/* Recovery Table View */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search Customer, Booking #, Phone..."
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
              <option value="All">All Statuses</option>
              <option value="Overdue">Overdue</option>
              <option value="Promised">Promised</option>
              <option value="Pending">Pending</option>
              <option value="Recovered">Recovered</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold border-b border-slate-100">
              <tr>
                <th className="py-3 px-4">Customer & Phone</th>
                <th className="py-3 px-4">Booking #</th>
                <th className="py-3 px-4">Due Date</th>
                <th className="py-3 px-4 text-right">Total Price</th>
                <th className="py-3 px-4 text-right">Remaining Due (PKR)</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4">Latest Notes</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No recovery items matching filter.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{item.customerName}</div>
                      <div className="text-[10px] text-slate-500">{formatPakPhone(item.customerPhone)}</div>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-700">{item.bookingNumber}</td>
                    <td className="py-3 px-4 text-slate-600">{formatDate(item.dueDate)}</td>
                    <td className="py-3 px-4 text-right font-medium text-slate-600">
                      {formatPKR(item.totalAmount)}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-rose-700">
                      {formatPKR(item.pendingAmount)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <Badge status={item.status} size="sm" />
                    </td>
                    <td className="py-3 px-4 max-w-xs truncate text-slate-500 text-[11px]">
                      {item.notes || 'No follow-up notes yet'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <WhatsAppButton
                          phone={item.customerPhone}
                          message={`Assalam-o-Alaikum ${item.customerName}, payment reminder from Safir Travel regarding booking #${item.bookingNumber}. Outstanding balance: ${formatPKR(item.pendingAmount)}. Due date: ${formatDate(item.dueDate)}. JazakAllah Khair.`}
                          size="sm"
                          label="WhatsApp"
                        />
                        <button
                          onClick={() => {
                            setSelectedItem(item);
                            setLogNotes(item.notes || '');
                            setNewStatus(item.status);
                            setNewDueDate(item.dueDate || '');
                            setIsLogModalOpen(true);
                          }}
                          className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[11px] font-medium transition-colors cursor-pointer"
                        >
                          Log Note
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Log Follow-up Note Modal */}
      <Modal
        isOpen={isLogModalOpen}
        onClose={() => setIsLogModalOpen(false)}
        title={`Recovery Follow-up: ${selectedItem?.customerName}`}
        size="sm"
      >
        <form onSubmit={handleSaveFollowup} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
            <select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value as any)}
              className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500"
            >
              <option value="Promised">Promised (Customer stated date)</option>
              <option value="Pending">Pending (Not contacted yet)</option>
              <option value="Overdue">Overdue (Expired deadline)</option>
              <option value="Recovered">Recovered (Fully Cleared)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Next Follow-up / Due Date</label>
            <input
              type="date"
              value={newDueDate}
              onChange={(e) => setNewDueDate(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Follow-up Notes / Pilgrim Feedback</label>
            <textarea
              rows={3}
              value={logNotes}
              onChange={(e) => setLogNotes(e.target.value)}
              placeholder="e.g. Spoke to customer via phone, promised bank transfer by Friday after salary credit."
              className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setIsLogModalOpen(false)}
              className="px-4 py-2 border border-slate-300 rounded-md text-xs text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-md text-xs font-medium cursor-pointer"
            >
              Save Follow-up
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
