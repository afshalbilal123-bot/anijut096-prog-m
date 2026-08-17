import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal.tsx';
import { ExpenseCategory, CompanyBankAccount } from '../../types/index.ts';
import { api } from '../../lib/api.ts';
import { useNotification } from '../../context/NotificationContext.tsx';
import { useAuth } from '../../context/AuthContext.tsx';

interface NewExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const NewExpenseModal: React.FC<NewExpenseModalProps> = ({
  isOpen,
  onClose,
  onSuccess
}) => {
  const { showToast } = useNotification();
  const { currentUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [bankAccounts, setBankAccounts] = useState<CompanyBankAccount[]>([]);

  const [formData, setFormData] = useState({
    title: '',
    category: 'Supplier Payments' as ExpenseCategory,
    amount: 15000,
    date: new Date().toISOString().slice(0, 10),
    paymentMethod: 'Bank Transfer' as any,
    companyBankAccountId: '',
    recipientName: '',
    description: ''
  });

  useEffect(() => {
    const fetchBanks = async () => {
      try {
        const banks = await api.getCompanyBankAccounts();
        setBankAccounts(banks);
        if (banks.length > 0) {
          setFormData((prev) => ({ ...prev, companyBankAccountId: banks[0].id }));
        }
      } catch (err) {
        console.error(err);
      }
    };
    if (isOpen) {
      fetchBanks();
    }
  }, [isOpen]);

  const categories: ExpenseCategory[] = [
    'Supplier Payments',
    'Airline Ticketing Deposit',
    'Saudi Ground Handling',
    'Office Rent & Utilities',
    'Staff Salaries & Commissions',
    'Marketing & Advertising',
    'Software & Subscriptions',
    'Stationery & Office Supplies',
    'Entertainment & Refreshments',
    'Taxes & Legal Fees',
    'Other Expenses'
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || formData.amount <= 0) {
      showToast('error', 'Validation Error', 'Title and valid amount are required.');
      return;
    }
    setLoading(true);
    try {
      const bank = bankAccounts.find((b) => b.id === formData.companyBankAccountId);
      await api.createExpense({
        ...formData,
        companyBankAccountName: bank?.bankName,
        recordedBy: currentUser?.name || 'Admin'
      });
      showToast('success', 'Expense Recorded', `Expense voucher recorded successfully.`);
      onSuccess();
      onClose();
    } catch (err: any) {
      showToast('error', 'Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Record Agency Expense"
      subtitle="Debit Office Accounts, Supplier Payments, Salaries, Rent & Utilities"
      maxWidth="lg"
      actions={
        <>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="expense-form"
            disabled={loading}
            className="px-6 py-2 text-xs font-bold text-white bg-rose-600 rounded-xl hover:bg-rose-700 disabled:opacity-50 shadow-md cursor-pointer"
          >
            {loading ? 'Saving...' : 'Record Expense Voucher'}
          </button>
        </>
      }
    >
      <form id="expense-form" onSubmit={handleSubmit} className="space-y-3.5 text-xs">
        <div>
          <label className="font-semibold block mb-1">Expense Title / Payee *</label>
          <input
            type="text"
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g. Office Rent DHA Phase 5 Lahore / PIA Advance Deposit"
            className="w-full p-2 border border-slate-300 rounded-xl bg-white font-bold"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="font-semibold block mb-1">Expense Category *</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
              className="w-full p-2 border border-slate-300 rounded-xl bg-white"
            >
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="font-semibold block mb-1 text-rose-700">Amount (PKR) *</label>
            <input
              type="number"
              required
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
              className="w-full p-2 border border-rose-400 rounded-xl bg-rose-50 font-extrabold text-rose-900 text-sm"
            />
          </div>

          <div>
            <label className="font-semibold block mb-1">Paid From Account</label>
            <select
              value={formData.companyBankAccountId}
              onChange={(e) => setFormData({ ...formData, companyBankAccountId: e.target.value })}
              className="w-full p-2 border border-slate-300 rounded-xl bg-white"
            >
              {bankAccounts.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.bankName} ({b.accountNumber})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="font-semibold block mb-1">Payment Method</label>
            <select
              value={formData.paymentMethod}
              onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value as any })}
              className="w-full p-2 border border-slate-300 rounded-xl bg-white"
            >
              <option value="Bank Transfer">Bank Transfer (IBFT)</option>
              <option value="Cash">Cash in Hand</option>
              <option value="Cheque">Company Cheque</option>
              <option value="Easypaisa">Easypaisa</option>
              <option value="JazzCash">JazzCash</option>
            </select>
          </div>

          <div>
            <label className="font-semibold block mb-1">Date</label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              className="w-full p-2 border border-slate-300 rounded-xl bg-white"
            />
          </div>

          <div>
            <label className="font-semibold block mb-1">Vendor / Recipient Name</label>
            <input
              type="text"
              value={formData.recipientName}
              onChange={(e) => setFormData({ ...formData, recipientName: e.target.value })}
              placeholder="e.g. Building Landlord / Saudia Handling"
              className="w-full p-2 border border-slate-300 rounded-xl bg-white"
            />
          </div>
        </div>

        <div>
          <label className="font-semibold block mb-1">Notes / Description</label>
          <textarea
            rows={2}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Additional details, invoice number or approval notes..."
            className="w-full p-2 border border-slate-300 rounded-xl bg-white"
          />
        </div>
      </form>
    </Modal>
  );
};
