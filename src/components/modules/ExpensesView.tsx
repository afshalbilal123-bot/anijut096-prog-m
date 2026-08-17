import React, { useState, useEffect } from 'react';
import { Receipt, Plus, Search, Filter, Download, DollarSign, Building2, Plane, CreditCard, Tag, Printer } from 'lucide-react';
import { Expense } from '../../types/index.ts';
import { api } from '../../lib/api.ts';
import { formatPKR, formatDate } from '../../lib/formatters.ts';
import { Modal } from '../common/Modal.tsx';
import { PrintDocumentModal } from '../print/PrintDocumentModal.tsx';
import { useNotification } from '../../context/NotificationContext.tsx';
import { useAuth } from '../../context/AuthContext.tsx';

export const ExpensesView: React.FC = () => {
  const { showToast } = useNotification();
  const { hasPermission } = useAuth();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);
  const [isPrintOpen, setIsPrintOpen] = useState(false);

  // Add Expense Modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newExpense, setNewExpense] = useState<Partial<Expense>>({
    title: '',
    category: 'Office Rent & Utilities',
    amount: 0,
    expenseDate: new Date().toISOString().split('T')[0],
    paymentMethod: 'Meezan Bank',
    paidTo: '',
    notes: ''
  });

  const fetchExpenses = async () => {
    setLoading(true);
    try {
      const data = await api.getExpenses();
      setExpenses(data);
    } catch (err: any) {
      showToast('error', 'Failed to load expenses', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  const totalExpenseAmount = expenses.reduce((sum, e) => sum + (e.amount || 0), 0);
  const airlinePayments = expenses.filter((e) => e.category === 'Airline Tickets / BSP').reduce((sum, e) => sum + e.amount, 0);
  const saudiHotelExpenses = expenses.filter((e) => e.category === 'Saudi Hotels & Umrah Services').reduce((sum, e) => sum + e.amount, 0);
  const officeExpenses = expenses.filter((e) => e.category === 'Office Rent & Utilities' || e.category === 'Staff Salaries & Welfare').reduce((sum, e) => sum + e.amount, 0);

  const handleCreateExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExpense.title || !newExpense.amount) {
      showToast('error', 'Missing Information', 'Please provide Expense Title and Amount.');
      return;
    }

    try {
      await api.createExpense(newExpense);
      showToast('success', 'Expense Recorded', `Recorded PKR ${newExpense.amount} for ${newExpense.title}`);
      setIsAddModalOpen(false);
      fetchExpenses();
    } catch (err: any) {
      showToast('error', 'Error', err.message);
    }
  };

  const filtered = expenses.filter((e) => {
    const matchesSearch =
      e.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (e.paidTo && e.paidTo.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (e.notes && e.notes.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCat = categoryFilter === 'All' || e.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Receipt className="w-6 h-6 text-teal-600" />
            <span>Operating & Vendor Expenses</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Airline BSP payments, Saudi hotel remittances, visa supplier charges, office rent, and utility bills.
          </p>
        </div>

        {hasPermission('finance', 'create') && (
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-md font-medium text-xs shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Record New Expense</span>
          </button>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Total Agency Outflow</span>
            <span className="bg-red-100 text-red-700 text-[10px] px-2 py-0.5 rounded-full font-bold">Outflow</span>
          </div>
          <div className="text-2xl font-bold text-slate-800">{formatPKR(totalExpenseAmount)}</div>
          <div className="text-xs text-slate-400 mt-1">{expenses.length} Vouchers Recorded</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Airline BSP Remittance</span>
            <span className="bg-blue-100 text-blue-700 text-[10px] px-2 py-0.5 rounded-full font-bold">Airlines</span>
          </div>
          <div className="text-2xl font-bold text-slate-800">{formatPKR(airlinePayments)}</div>
          <div className="text-xs text-slate-400 mt-1">PIA, Saudia, Emirates, Serene</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Saudi Umrah / Hotels</span>
            <span className="bg-teal-100 text-teal-700 text-[10px] px-2 py-0.5 rounded-full font-bold">Pilgrimage</span>
          </div>
          <div className="text-2xl font-bold text-slate-800">{formatPKR(saudiHotelExpenses)}</div>
          <div className="text-xs text-slate-400 mt-1">Makkah & Madinah Suppliers</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Office & Operations</span>
            <span className="bg-purple-100 text-purple-700 text-[10px] px-2 py-0.5 rounded-full font-bold">Admin</span>
          </div>
          <div className="text-2xl font-bold text-slate-800">{formatPKR(officeExpenses)}</div>
          <div className="text-xs text-slate-400 mt-1">Rent, Electricity, Tea, Supplies</div>
        </div>
      </div>

      {/* Expenses Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search Title, Paid To, Notes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500 focus:bg-white text-slate-900"
              />
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-md text-xs font-medium text-slate-700"
            >
              <option value="All">All Categories</option>
              <option value="Airline Tickets / BSP">Airline Tickets / BSP</option>
              <option value="Saudi Hotels & Umrah Services">Saudi Hotels & Umrah Services</option>
              <option value="Visa Processing Fees">Visa Processing Fees</option>
              <option value="Transport / Coach Rental">Transport / Coach Rental</option>
              <option value="Office Rent & Utilities">Office Rent & Utilities</option>
              <option value="Staff Salaries & Welfare">Staff Salaries & Welfare</option>
              <option value="Marketing & Advertising">Marketing & Advertising</option>
              <option value="Miscellaneous">Miscellaneous</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold border-b border-slate-100">
              <tr>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Expense Title</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Paid To</th>
                <th className="py-3 px-4">Payment Method</th>
                <th className="py-3 px-4 text-right">Amount (PKR)</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    No expense records matching filter.
                  </td>
                </tr>
              ) : (
                filtered.map((e) => (
                  <tr key={e.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4 text-slate-600">{formatDate(e.expenseDate)}</td>
                    <td className="py-3 px-4 font-bold text-slate-900">{e.title}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                        {e.category}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-700">{e.paidTo || '-'}</td>
                    <td className="py-3 px-4 text-slate-600">{e.paymentMethod}</td>
                    <td className="py-3 px-4 text-right font-bold text-rose-700">
                      -{formatPKR(e.amount)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => {
                          setSelectedExpense(e);
                          setIsPrintOpen(true);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-100 hover:bg-teal-50 text-slate-700 hover:text-teal-700 font-semibold text-[11px] transition-colors cursor-pointer"
                        title="Print Expense Payment Voucher"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Voucher</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Expense Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Record Agency Expense"
        size="md"
      >
        <form onSubmit={handleCreateExpense} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Expense Title</label>
            <input
              type="text"
              value={newExpense.title}
              onChange={(e) => setNewExpense({ ...newExpense, title: e.target.value })}
              placeholder="e.g. PIA Group Ticket Settlement #1092"
              className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
              <select
                value={newExpense.category}
                onChange={(e) => setNewExpense({ ...newExpense, category: e.target.value as any })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500"
              >
                <option value="Airline Tickets / BSP">Airline Tickets / BSP</option>
                <option value="Saudi Hotels & Umrah Services">Saudi Hotels & Umrah Services</option>
                <option value="Visa Processing Fees">Visa Processing Fees</option>
                <option value="Transport / Coach Rental">Transport / Coach Rental</option>
                <option value="Office Rent & Utilities">Office Rent & Utilities</option>
                <option value="Staff Salaries & Welfare">Staff Salaries & Welfare</option>
                <option value="Marketing & Advertising">Marketing & Advertising</option>
                <option value="Miscellaneous">Miscellaneous</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Amount (PKR)</label>
              <input
                type="number"
                value={newExpense.amount}
                onChange={(e) => setNewExpense({ ...newExpense, amount: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500 font-bold"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Method / Source</label>
              <select
                value={newExpense.paymentMethod}
                onChange={(e) => setNewExpense({ ...newExpense, paymentMethod: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500"
              >
                <option value="Meezan Bank">Meezan Bank</option>
                <option value="HBL">HBL</option>
                <option value="Bank Alfalah">Bank Alfalah</option>
                <option value="Cash in Hand">Cash in Hand</option>
                <option value="JazzCash">JazzCash</option>
                <option value="Easypaisa">Easypaisa</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Paid To / Vendor</label>
              <input
                type="text"
                value={newExpense.paidTo}
                onChange={(e) => setNewExpense({ ...newExpense, paidTo: e.target.value })}
                placeholder="e.g. PIA BSP / Swissotel Makkah"
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Notes / Voucher Details</label>
            <textarea
              rows={2}
              value={newExpense.notes}
              onChange={(e) => setNewExpense({ ...newExpense, notes: e.target.value })}
              placeholder="Additional remarks or reference slip #..."
              className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2 border border-slate-300 rounded-md text-xs text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-md text-xs font-medium cursor-pointer"
            >
              Record Expense
            </button>
          </div>
        </form>
      </Modal>

      {/* Expense Voucher Print Modal */}
      {selectedExpense && (
        <PrintDocumentModal
          isOpen={isPrintOpen}
          onClose={() => {
            setIsPrintOpen(false);
            setSelectedExpense(null);
          }}
          documentType="expense-voucher"
          data={selectedExpense}
          title={`Expense Voucher: ${selectedExpense.title}`}
        />
      )}
    </div>
  );
};
