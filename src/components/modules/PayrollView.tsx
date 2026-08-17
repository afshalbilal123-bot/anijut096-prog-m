import React, { useState, useEffect } from 'react';
import { Users, Plus, Search, Filter, Printer, DollarSign, Award, CreditCard, Building } from 'lucide-react';
import { PayrollItem } from '../../types/index.ts';
import { api } from '../../lib/api.ts';
import { formatPKR, formatDate } from '../../lib/formatters.ts';
import { Modal } from '../common/Modal.tsx';
import { PrintDocumentModal } from '../print/PrintDocumentModal.tsx';
import { useNotification } from '../../context/NotificationContext.tsx';
import { useAuth } from '../../context/AuthContext.tsx';

export const PayrollView: React.FC = () => {
  const { showToast } = useNotification();
  const { hasPermission } = useAuth();
  const [payrollItems, setPayrollItems] = useState<PayrollItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [monthFilter, setMonthFilter] = useState('Current');

  // Add Salary Modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newPayroll, setNewPayroll] = useState<Partial<PayrollItem>>({
    staffName: '',
    staffRole: 'Ticketing Agent',
    month: new Date().toLocaleString('default', { month: 'long', year: 'numeric' }),
    baseSalary: 60000,
    commissions: 15000,
    deductions: 0,
    netSalary: 75000,
    status: 'Paid',
    disbursementDate: new Date().toISOString().split('T')[0],
    paymentMethod: 'Meezan Bank'
  });

  // Print Salary Slip
  const [selectedSlip, setSelectedSlip] = useState<PayrollItem | null>(null);
  const [isPrintOpen, setIsPrintOpen] = useState(false);

  const fetchPayroll = async () => {
    setLoading(true);
    try {
      const data = await api.getPayroll();
      setPayrollItems(data);
    } catch (err: any) {
      showToast('error', 'Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayroll();
  }, []);

  const totalPayrollCost = payrollItems.reduce((sum, p) => sum + (p.netSalary || 0), 0);
  const totalCommissions = payrollItems.reduce((sum, p) => sum + (p.commissions || 0), 0);
  const totalDisbursed = payrollItems.filter((p) => p.status === 'Paid').reduce((sum, p) => sum + p.netSalary, 0);

  const handleAddPayroll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPayroll.staffName || !newPayroll.baseSalary) {
      showToast('error', 'Missing Fields', 'Please specify Staff Name and Base Salary');
      return;
    }

    const net = (Number(newPayroll.baseSalary) || 0) + (Number(newPayroll.commissions) || 0) - (Number(newPayroll.deductions) || 0);

    try {
      await api.createPayrollItem({
        ...newPayroll,
        netSalary: net
      });
      showToast('success', 'Payroll Recorded', `Processed salary slip for ${newPayroll.staffName}`);
      setIsAddModalOpen(false);
      fetchPayroll();
    } catch (err: any) {
      showToast('error', 'Error', err.message);
    }
  };

  const filtered = payrollItems.filter((p) =>
    p.staffName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.staffRole.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.month.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-teal-600" />
            <span>Staff Payroll & Sales Commissions</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage travel consultant salaries, ticket sale incentives, Umrah commissions, and printable salary payslips.
          </p>
        </div>

        {hasPermission('finance', 'create') && (
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-md font-medium text-xs shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Generate Salary Slip</span>
          </button>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Total Monthly Payroll</span>
            <span className="bg-blue-100 text-blue-700 text-[10px] px-2 py-0.5 rounded-full font-bold">Liability</span>
          </div>
          <div className="text-2xl font-bold text-slate-800">{formatPKR(totalPayrollCost)}</div>
          <div className="text-xs text-slate-400 mt-1">{payrollItems.length} Staff Members Recorded</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Booking Commissions</span>
            <span className="bg-green-100 text-green-700 text-[10px] px-2 py-0.5 rounded-full font-bold">Incentives</span>
          </div>
          <div className="text-2xl font-bold text-emerald-700">{formatPKR(totalCommissions)}</div>
          <div className="text-xs text-slate-400 mt-1">Paid on ticket/visa targets</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Disbursed from Banks</span>
            <span className="bg-teal-100 text-teal-700 text-[10px] px-2 py-0.5 rounded-full font-bold">Cleared</span>
          </div>
          <div className="text-2xl font-bold text-slate-800">{formatPKR(totalDisbursed)}</div>
          <div className="text-xs text-slate-400 mt-1">Meezan & HBL corporate accounts</div>
        </div>
      </div>

      {/* Payroll Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search Staff Name, Role, Month..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500 focus:bg-white text-slate-900"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold border-b border-slate-100">
              <tr>
                <th className="py-3 px-4">Staff Member</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Salary Month</th>
                <th className="py-3 px-4 text-right">Base Salary</th>
                <th className="py-3 px-4 text-right">Commissions</th>
                <th className="py-3 px-4 text-right">Deductions</th>
                <th className="py-3 px-4 text-right">Net Payable (PKR)</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Payslip</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-400">
                    No payroll entries found.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4 font-bold text-slate-900">{p.staffName}</td>
                    <td className="py-3 px-4 text-slate-600">{p.staffRole}</td>
                    <td className="py-3 px-4 font-medium text-slate-700">{p.month}</td>
                    <td className="py-3 px-4 text-right text-slate-600">{formatPKR(p.baseSalary)}</td>
                    <td className="py-3 px-4 text-right text-emerald-700 font-semibold">
                      +{formatPKR(p.commissions || 0)}
                    </td>
                    <td className="py-3 px-4 text-right text-rose-700">
                      -{formatPKR(p.deductions || 0)}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-slate-900 text-sm">
                      {formatPKR(p.netSalary)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-green-100 text-green-700 uppercase">
                        {p.status || 'Paid'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => {
                          setSelectedSlip(p);
                          setIsPrintOpen(true);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-teal-50 hover:bg-teal-100 text-teal-700 font-semibold text-[11px] transition-colors cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Print Slip</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Generate Salary Slip Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Generate Staff Salary Slip"
        size="md"
      >
        <form onSubmit={handleAddPayroll} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Staff Member Name</label>
              <input
                type="text"
                value={newPayroll.staffName}
                onChange={(e) => setNewPayroll({ ...newPayroll, staffName: e.target.value })}
                placeholder="e.g. Farhan Ali"
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Staff Designation</label>
              <input
                type="text"
                value={newPayroll.staffRole}
                onChange={(e) => setNewPayroll({ ...newPayroll, staffRole: e.target.value })}
                placeholder="e.g. Senior Umrah Consultant"
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Salary Month</label>
              <input
                type="text"
                value={newPayroll.month}
                onChange={(e) => setNewPayroll({ ...newPayroll, month: e.target.value })}
                placeholder="e.g. March 2026"
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Base Salary (PKR)</label>
              <input
                type="number"
                value={newPayroll.baseSalary}
                onChange={(e) => setNewPayroll({ ...newPayroll, baseSalary: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500 font-bold"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Commissions / Incentives (PKR)</label>
              <input
                type="number"
                value={newPayroll.commissions}
                onChange={(e) => setNewPayroll({ ...newPayroll, commissions: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tax / Loan Deductions (PKR)</label>
              <input
                type="number"
                value={newPayroll.deductions}
                onChange={(e) => setNewPayroll({ ...newPayroll, deductions: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Disbursement Bank</label>
              <select
                value={newPayroll.paymentMethod}
                onChange={(e) => setNewPayroll({ ...newPayroll, paymentMethod: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500"
              >
                <option value="Meezan Bank">Meezan Bank</option>
                <option value="HBL">HBL</option>
                <option value="Bank Alfalah">Bank Alfalah</option>
                <option value="Cash">Cash in Hand</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
              <select
                value={newPayroll.status}
                onChange={(e) => setNewPayroll({ ...newPayroll, status: e.target.value as any })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500"
              >
                <option value="Paid">Paid / Transferred</option>
                <option value="Pending">Pending Approval</option>
              </select>
            </div>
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
              Generate Payslip
            </button>
          </div>
        </form>
      </Modal>

      {/* Salary Slip Print Modal */}
      {selectedSlip && (
        <PrintDocumentModal
          isOpen={isPrintOpen}
          onClose={() => {
            setIsPrintOpen(false);
            setSelectedSlip(null);
          }}
          documentType="payroll-slip"
          data={selectedSlip}
          title={`Salary Slip - ${selectedSlip.staffName}`}
        />
      )}
    </div>
  );
};
