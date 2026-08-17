import React, { useState } from 'react';
import { Modal } from '../common/Modal.tsx';
import { Customer } from '../../types/index.ts';
import { api } from '../../lib/api.ts';
import { useNotification } from '../../context/NotificationContext.tsx';
import { useAuth } from '../../context/AuthContext.tsx';

interface NewCustomerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (customer: Customer) => void;
  customerToEdit?: Customer | null;
}

export const NewCustomerModal: React.FC<NewCustomerModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  customerToEdit
}) => {
  const { showToast } = useNotification();
  const { currentUser } = useAuth();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState<Partial<Customer>>({
    fullName: customerToEdit?.fullName || '',
    phone: customerToEdit?.phone || '',
    email: customerToEdit?.email || '',
    cnic: customerToEdit?.cnic || '',
    passportNumber: customerToEdit?.passportNumber || '',
    passportExpiryDate: customerToEdit?.passportExpiryDate || '',
    city: customerToEdit?.city || 'Lahore',
    address: customerToEdit?.address || '',
    dateOfBirth: customerToEdit?.dateOfBirth || '',
    gender: customerToEdit?.gender || 'Male',
    emergencyContactName: customerToEdit?.emergencyContactName || '',
    emergencyContactPhone: customerToEdit?.emergencyContactPhone || '',
    notes: customerToEdit?.notes || '',
    status: customerToEdit?.status || 'Active',
    customerBankAccounts: customerToEdit?.customerBankAccounts || []
  });

  const [initialBank, setInitialBank] = useState({
    bankName: 'Meezan Bank',
    accountTitle: '',
    accountNumber: '',
    iban: '',
    branchCode: '',
    branchCity: 'Lahore'
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName || !formData.phone || !formData.cnic) {
      showToast('error', 'Required Fields Missing', 'Please provide Full Name, Phone, and CNIC number.');
      return;
    }

    setLoading(true);
    try {
      if (customerToEdit) {
        const updated = await api.updateCustomer(customerToEdit.id, formData);
        showToast('success', 'Customer Updated', `${updated.fullName}'s profile has been updated.`);
        onSuccess(updated);
      } else {
        const payload: any = {
          ...formData,
          createdBy: currentUser?.name || 'Admin',
          customerBankAccounts: initialBank.accountNumber
            ? [
                {
                  id: `cba-${Date.now()}`,
                  customerId: '',
                  bankName: initialBank.bankName,
                  accountTitle: initialBank.accountTitle || formData.fullName,
                  accountNumber: initialBank.accountNumber,
                  iban: initialBank.iban,
                  branchCode: initialBank.branchCode,
                  branchCity: initialBank.branchCity,
                  isPrimary: true,
                  createdAt: new Date().toISOString()
                }
              ]
            : []
        };
        const created = await api.createCustomer(payload);
        showToast('success', 'Customer Created', `${created.fullName} registered successfully.`);
        onSuccess(created);
      }
      onClose();
    } catch (err: any) {
      showToast('error', 'Operation Failed', err.message || 'Could not save customer.');
    } finally {
      setLoading(false);
    }
  };

  const pakistaniBanks = [
    'Meezan Bank Limited',
    'Habib Bank Limited (HBL)',
    'United Bank Limited (UBL)',
    'MCB Bank Limited',
    'Bank Alfalah',
    'Faysal Bank',
    'Allied Bank Limited (ABL)',
    'Bank of Punjab (BOP)',
    'Askari Bank',
    'Standard Chartered Pakistan',
    'Dubai Islamic Bank Pakistan',
    'BankIslami Pakistan',
    'Soneri Bank',
    'JS Bank',
    'Easypaisa / Telenor Microfinance',
    'JazzCash / Mobilink Microfinance',
    'SadaPay',
    'NayaPay'
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={customerToEdit ? `Edit Customer: ${customerToEdit.fullName}` : 'Register New Customer'}
      subtitle="Pakistani Travel CRM Traveler & Pilgrim Profile Registration"
      maxWidth="3xl"
      actions={
        <>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="customer-form"
            disabled={loading}
            className="px-5 py-2 text-xs font-bold text-white bg-emerald-600 rounded-xl hover:bg-emerald-700 disabled:opacity-50 shadow-md transition-all"
          >
            {loading ? 'Saving...' : customerToEdit ? 'Save Changes' : 'Register Customer'}
          </button>
        </>
      }
    >
      <form id="customer-form" onSubmit={handleSubmit} className="space-y-6">
        {/* Personal Details */}
        <div>
          <h4 className="text-xs font-bold uppercase text-slate-500 tracking-wider mb-3">
            1. Personal & Contact Information
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">
                Full Name (as on Passport/CNIC) *
              </label>
              <input
                type="text"
                required
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                placeholder="e.g. Muhammad Farooq"
                className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Gender *</label>
              <select
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value as any })}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                WhatsApp / Mobile Phone *
              </label>
              <input
                type="text"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="0300-1234567"
                className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Email Address</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="customer@gmail.com"
                className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">City *</label>
              <input
                type="text"
                required
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                placeholder="Lahore, Karachi, Islamabad..."
                className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Identity & Travel Documents */}
        <div>
          <h4 className="text-xs font-bold uppercase text-slate-500 tracking-wider mb-3">
            2. National Identity & Passport Details
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Pakistani CNIC Number *
              </label>
              <input
                type="text"
                required
                value={formData.cnic}
                onChange={(e) => setFormData({ ...formData, cnic: e.target.value })}
                placeholder="35201-1234567-1"
                className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Passport Number</label>
              <input
                type="text"
                value={formData.passportNumber}
                onChange={(e) => setFormData({ ...formData, passportNumber: e.target.value.toUpperCase() })}
                placeholder="e.g. AB1234567"
                className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none uppercase"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Passport Expiry Date</label>
              <input
                type="date"
                value={formData.passportExpiryDate}
                onChange={(e) => setFormData({ ...formData, passportExpiryDate: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">Postal Address</label>
              <input
                type="text"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="House #, Street, Area, City"
                className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Date of Birth</label>
              <input
                type="date"
                value={formData.dateOfBirth}
                onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Emergency Contact */}
        <div>
          <h4 className="text-xs font-bold uppercase text-slate-500 tracking-wider mb-3">
            3. Emergency Relative Contact (Pakistan / Saudi Arabia)
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Relative Name</label>
              <input
                type="text"
                value={formData.emergencyContactName}
                onChange={(e) => setFormData({ ...formData, emergencyContactName: e.target.value })}
                placeholder="e.g. Tariq Mehmood (Brother)"
                className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Emergency Phone</label>
              <input
                type="text"
                value={formData.emergencyContactPhone}
                onChange={(e) => setFormData({ ...formData, emergencyContactPhone: e.target.value })}
                placeholder="0321-9876543"
                className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Customer Primary Bank Account Details (For Refunds / Transfer Verification) */}
        {!customerToEdit && (
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
            <h4 className="text-xs font-bold uppercase text-slate-700 tracking-wider mb-2">
              4. Customer's Bank Account (For Inward/Outward Transfers)
            </h4>
            <p className="text-[11px] text-slate-500 mb-3">
              Optional: Record customer's primary bank account for payment reconciliation and refund settlements.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Bank Name</label>
                <select
                  value={initialBank.bankName}
                  onChange={(e) => setInitialBank({ ...initialBank, bankName: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white"
                >
                  {pakistaniBanks.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Account Title</label>
                <input
                  type="text"
                  value={initialBank.accountTitle}
                  onChange={(e) => setInitialBank({ ...initialBank, accountTitle: e.target.value })}
                  placeholder={formData.fullName || 'Title as on cheque'}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Account Number</label>
                <input
                  type="text"
                  value={initialBank.accountNumber}
                  onChange={(e) => setInitialBank({ ...initialBank, accountNumber: e.target.value })}
                  placeholder="02010103948291"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">IBAN (24 Characters)</label>
                <input
                  type="text"
                  value={initialBank.iban}
                  onChange={(e) => setInitialBank({ ...initialBank, iban: e.target.value.toUpperCase() })}
                  placeholder="PK65MEZN0002010103948291"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none uppercase"
                />
              </div>
            </div>
          </div>
        )}
      </form>
    </Modal>
  );
};
