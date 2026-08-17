import React, { useState, useEffect } from 'react';
import { Landmark, Plus, Search, ArrowUpRight, ArrowDownLeft, Wallet, CreditCard, Building2, Smartphone, DollarSign, Filter, Download } from 'lucide-react';
import { CompanyBankAccount, Payment } from '../../types/index.ts';
import { api } from '../../lib/api.ts';
import { formatPKR, formatDate } from '../../lib/formatters.ts';
import { Modal } from '../common/Modal.tsx';
import { useNotification } from '../../context/NotificationContext.tsx';
import { useAuth } from '../../context/AuthContext.tsx';

export const AccountsView: React.FC = () => {
  const { showToast } = useNotification();
  const { hasPermission } = useAuth();
  const [accounts, setAccounts] = useState<CompanyBankAccount[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAccountFilter, setSelectedAccountFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  // Add Bank Modal
  const [isAddBankOpen, setIsAddBankOpen] = useState(false);
  const [newBank, setNewBank] = useState<Partial<CompanyBankAccount>>({
    bankName: 'Meezan Bank',
    accountTitle: 'Safir Travel & Tours Pvt Ltd',
    accountNumber: '',
    iban: 'PK00MEZN0000000000000000',
    branchName: 'Main Gulberg Branch',
    branchCity: 'Lahore',
    currentBalance: 0,
    isActive: true,
    accountType: 'Bank Account'
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [accs, pmts] = await Promise.all([
        api.getCompanyBankAccounts(),
        api.getPayments()
      ]);
      setAccounts(accs);
      setPayments(pmts);
    } catch (err: any) {
      showToast('error', 'Failed to fetch accounts', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const totalBankBalances = accounts.reduce((sum, a) => sum + (a.currentBalance || 0), 0);

  const handleAddAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBank.accountNumber || !newBank.accountTitle) {
      showToast('error', 'Missing Information', 'Please provide Account Title and Number.');
      return;
    }

    try {
      await api.createCompanyBankAccount(newBank);
      showToast('success', 'Account Added', `${newBank.bankName} added successfully.`);
      setIsAddBankOpen(false);
      fetchData();
    } catch (err: any) {
      showToast('error', 'Error', err.message);
    }
  };

  const filteredPayments = payments.filter((p) => {
    const matchesSearch =
      p.receiptNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.bookingNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.transactionReference?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesAcc =
      selectedAccountFilter === 'All' ||
      p.receivingAccount?.toLowerCase().includes(selectedAccountFilter.toLowerCase()) ||
      p.paymentMethod?.toLowerCase().includes(selectedAccountFilter.toLowerCase());

    return matchesSearch && matchesAcc;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Landmark className="w-6 h-6 text-teal-600" />
            <span>Bank & Cash Accounts</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Meezan, HBL, Bank Alfalah, JazzCash, Easypaisa and Cash-in-Hand ledgers with real-time settlement tracking.
          </p>
        </div>

        {hasPermission('finance', 'create') && (
          <button
            onClick={() => setIsAddBankOpen(true)}
            className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-md font-medium text-xs shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Bank / Wallet Account</span>
          </button>
        )}
      </div>

      {/* Account Balances Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Liquidity */}
        <div className="bg-slate-900 text-white p-5 rounded-xl border border-slate-800 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-teal-400 tracking-wider">Total Agency Liquidity</span>
            <Wallet className="w-5 h-5 text-teal-400" />
          </div>
          <div className="my-3">
            <div className="text-2xl font-bold text-white">{formatPKR(totalBankBalances)}</div>
            <div className="text-xs text-slate-400 mt-1">{accounts.length} Active Financial Accounts</div>
          </div>
          <div className="text-[11px] text-teal-300 font-medium pt-2 border-t border-slate-800 flex items-center justify-between">
            <span>Available for Airline/Hotel Remittance</span>
          </div>
        </div>

        {/* Bank Cards */}
        {accounts.map((acc) => {
          const isWallet = acc.accountType === 'Mobile Wallet' || acc.bankName.includes('JazzCash') || acc.bankName.includes('Easypaisa');
          const isCash = acc.accountType === 'Cash in Hand';
          return (
            <div
              key={acc.id}
              className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between hover:border-teal-500 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs font-semibold uppercase text-slate-500 tracking-wider block">
                    {acc.accountType}
                  </span>
                  <h3 className="font-bold text-slate-900 text-base mt-0.5">{acc.bankName}</h3>
                </div>
                <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-700 shrink-0">
                  {isCash ? (
                    <DollarSign className="w-4 h-4 text-emerald-600" />
                  ) : isWallet ? (
                    <Smartphone className="w-4 h-4 text-orange-600" />
                  ) : (
                    <Building2 className="w-4 h-4 text-teal-600" />
                  )}
                </div>
              </div>

              <div className="my-3">
                <div className="text-xl font-bold text-slate-900">{formatPKR(acc.currentBalance)}</div>
                <div className="text-[11px] text-slate-500 font-mono mt-0.5 truncate">
                  {acc.accountNumber || acc.iban || 'Physical Cash Safe'}
                </div>
              </div>

              <div className="text-[10px] text-slate-400 pt-2 border-t border-slate-100 flex items-center justify-between">
                <span className="truncate">{acc.branchName || acc.branchCity || 'HQ'}</span>
                <span className="text-teal-600 font-semibold uppercase">{acc.isActive ? 'Active' : 'Disabled'}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Payment Transactions & Settlement Ledger */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-slate-800">Bank & Cash Inflow Transactions</h3>
            <p className="text-xs text-slate-500">Live transaction records from bookings, pilgrims, and direct receipts</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search Receipt, Customer, Ref..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500 focus:bg-white text-slate-900"
              />
            </div>
            <select
              value={selectedAccountFilter}
              onChange={(e) => setSelectedAccountFilter(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-md text-xs font-medium text-slate-700"
            >
              <option value="All">All Channels</option>
              <option value="Cash">Cash</option>
              <option value="Meezan">Meezan Bank</option>
              <option value="HBL">HBL</option>
              <option value="JazzCash">JazzCash</option>
              <option value="Easypaisa">Easypaisa</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold border-b border-slate-100">
              <tr>
                <th className="py-3 px-4">Receipt #</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Customer & Ref</th>
                <th className="py-3 px-4">Channel / Bank</th>
                <th className="py-3 px-4">Tx Reference / Slip #</th>
                <th className="py-3 px-4 text-right">Amount (PKR)</th>
                <th className="py-3 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    No transactions recorded for this filter.
                  </td>
                </tr>
              ) : (
                filteredPayments.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4 font-bold text-slate-900">{p.receiptNumber}</td>
                    <td className="py-3 px-4 text-slate-600">{formatDate(p.paymentDate)}</td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-800">{p.customerName}</div>
                      <div className="text-[10px] text-slate-400">Booking: {p.bookingNumber}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-medium text-slate-700">{p.receivingAccount || p.paymentMethod}</span>
                    </td>
                    <td className="py-3 px-4 text-slate-600 font-mono">
                      {p.transactionReference || '-'}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-emerald-700">
                      +{formatPKR(p.amount)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-green-100 text-green-700 uppercase">
                        {p.status || 'Verified'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Bank Modal */}
      <Modal
        isOpen={isAddBankOpen}
        onClose={() => setIsAddBankOpen(false)}
        title="Add Company Bank / Wallet Account"
        size="md"
      >
        <form onSubmit={handleAddAccount} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Account Type</label>
            <select
              value={newBank.accountType}
              onChange={(e) => setNewBank({ ...newBank, accountType: e.target.value as any })}
              className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500"
            >
              <option value="Bank Account">Bank Account (Pakistani Commercial Bank)</option>
              <option value="Mobile Wallet">Mobile Wallet (JazzCash / Easypaisa)</option>
              <option value="Cash in Hand">Physical Cash Safe</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Bank / Institution Name</label>
              <input
                type="text"
                value={newBank.bankName}
                onChange={(e) => setNewBank({ ...newBank, bankName: e.target.value })}
                placeholder="e.g. Meezan Bank, HBL, Bank Alfalah"
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Account Title</label>
              <input
                type="text"
                value={newBank.accountTitle}
                onChange={(e) => setNewBank({ ...newBank, accountTitle: e.target.value })}
                placeholder="Safir Travel & Tours"
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Account Number / Mobile #</label>
              <input
                type="text"
                value={newBank.accountNumber}
                onChange={(e) => setNewBank({ ...newBank, accountNumber: e.target.value })}
                placeholder="e.g. 0201010349281"
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Opening Balance (PKR)</label>
              <input
                type="number"
                value={newBank.currentBalance}
                onChange={(e) => setNewBank({ ...newBank, currentBalance: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">IBAN (24 Characters)</label>
            <input
              type="text"
              value={newBank.iban}
              onChange={(e) => setNewBank({ ...newBank, iban: e.target.value })}
              placeholder="PK00MEZN0000000000000000"
              className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500 font-mono"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Branch Name</label>
              <input
                type="text"
                value={newBank.branchName}
                onChange={(e) => setNewBank({ ...newBank, branchName: e.target.value })}
                placeholder="Gulberg III Branch"
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
              <input
                type="text"
                value={newBank.branchCity}
                onChange={(e) => setNewBank({ ...newBank, branchCity: e.target.value })}
                placeholder="Lahore"
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setIsAddBankOpen(false)}
              className="px-4 py-2 border border-slate-300 rounded-md text-xs text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-md text-xs font-medium cursor-pointer"
            >
              Save Bank Account
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
