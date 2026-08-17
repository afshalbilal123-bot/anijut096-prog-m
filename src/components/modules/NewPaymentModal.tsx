import React, { useState, useEffect } from 'react';
import { CreditCard, DollarSign, User, Building, Calendar, FileText, CheckCircle2 } from 'lucide-react';
import { Customer, Booking, CompanyBankAccount } from '../../types/index.ts';
import { api } from '../../lib/api.ts';
import { formatPKR } from '../../lib/formatters.ts';
import { Modal } from '../common/Modal.tsx';
import { useNotification } from '../../context/NotificationContext.tsx';

interface NewPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPaymentCreated?: () => void;
  initialBookingId?: string;
  initialCustomerId?: string;
}

export const NewPaymentModal: React.FC<NewPaymentModalProps> = ({
  isOpen,
  onClose,
  onPaymentCreated,
  initialBookingId,
  initialCustomerId
}) => {
  const { showToast } = useNotification();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [bankAccounts, setBankAccounts] = useState<CompanyBankAccount[]>([]);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    customerId: initialCustomerId || '',
    bookingId: initialBookingId || '',
    amount: '',
    paymentDate: new Date().toISOString().split('T')[0],
    paymentMethod: 'Meezan Bank',
    receivingAccount: 'Meezan Bank - Main Gulberg Branch',
    transactionReference: '',
    notes: ''
  });

  useEffect(() => {
    if (isOpen) {
      const loadInitial = async () => {
        try {
          const [cList, bList, accs] = await Promise.all([
            api.getCustomers(),
            api.getBookings(),
            api.getCompanyBankAccounts()
          ]);
          setCustomers(cList);
          setBookings(bList);
          setBankAccounts(accs);

          if (initialCustomerId) {
            setFormData((prev) => ({ ...prev, customerId: initialCustomerId }));
          }
          if (initialBookingId) {
            const matchedB = bList.find((b) => b.id === initialBookingId);
            if (matchedB) {
              setFormData((prev) => ({
                ...prev,
                bookingId: matchedB.id,
                customerId: matchedB.customerId,
                amount: String(matchedB.remainingAmount > 0 ? matchedB.remainingAmount : (matchedB.sellingPrice - matchedB.paidAmount))
              }));
            }
          }
        } catch (err) {
          console.error(err);
        }
      };
      loadInitial();
    }
  }, [isOpen, initialBookingId, initialCustomerId]);

  const handleCustomerChange = (cid: string) => {
    setFormData((prev) => ({ ...prev, customerId: cid }));
    // filter customer bookings
    const custBookings = bookings.filter((b) => b.customerId === cid);
    if (custBookings.length > 0) {
      const latest = custBookings[0];
      const remaining = latest.remainingAmount !== undefined ? latest.remainingAmount : (latest.sellingPrice - latest.paidAmount);
      setFormData((prev) => ({
        ...prev,
        customerId: cid,
        bookingId: latest.id,
        amount: String(remaining > 0 ? remaining : latest.sellingPrice)
      }));
    }
  };

  const handleBookingChange = (bid: string) => {
    const b = bookings.find((bk) => bk.id === bid);
    if (b) {
      const remaining = b.remainingAmount !== undefined ? b.remainingAmount : (b.sellingPrice - b.paidAmount);
      setFormData((prev) => ({
        ...prev,
        bookingId: bid,
        customerId: b.customerId,
        amount: String(remaining > 0 ? remaining : b.sellingPrice)
      }));
    } else {
      setFormData((prev) => ({ ...prev, bookingId: bid }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.customerId || !formData.amount || Number(formData.amount) <= 0) {
      showToast('error', 'Missing Information', 'Please select customer and enter a valid PKR amount.');
      return;
    }

    setLoading(true);
    try {
      const customer = customers.find((c) => c.id === formData.customerId);
      const booking = bookings.find((b) => b.id === formData.bookingId);

      await api.createPayment({
        customerId: formData.customerId,
        customerName: customer ? customer.fullName : 'Customer',
        bookingId: formData.bookingId || undefined,
        bookingNumber: booking ? booking.bookingNumber : undefined,
        amount: Number(formData.amount),
        paymentDate: formData.paymentDate,
        paymentMethod: formData.paymentMethod,
        receivingAccount: formData.receivingAccount,
        transactionReference: formData.transactionReference,
        notes: formData.notes
      });

      showToast('success', 'Payment Received', `Recorded ${formatPKR(formData.amount)} received from ${customer?.fullName}`);
      if (onPaymentCreated) onPaymentCreated();
      onClose();
    } catch (err: any) {
      showToast('error', 'Payment Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Receive Customer Payment (E-Sanad)" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Customer Select */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Select Customer / Pilgrim</label>
          <select
            value={formData.customerId}
            onChange={(e) => handleCustomerChange(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500"
            required
          >
            <option value="">-- Choose Customer --</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.fullName} - {c.phone} ({c.city})
              </option>
            ))}
          </select>
        </div>

        {/* Linked Booking (Optional) */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Linked Travel Booking (Optional)
          </label>
          <select
            value={formData.bookingId}
            onChange={(e) => handleBookingChange(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500"
          >
            <option value="">-- General Payment / Advance --</option>
            {bookings
              .filter((b) => !formData.customerId || b.customerId === formData.customerId)
              .map((b) => (
                <option key={b.id} value={b.id}>
                  {b.bookingNumber} - {b.serviceType} ({b.customerName}) | Remaining: {formatPKR(b.remainingAmount !== undefined ? b.remainingAmount : (b.sellingPrice - b.paidAmount))}
                </option>
              ))}
          </select>
        </div>

        {/* Amount and Date */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Received Amount (PKR)</label>
            <input
              type="number"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              placeholder="e.g. 150000"
              className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500 font-bold text-slate-900"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Date</label>
            <input
              type="date"
              value={formData.paymentDate}
              onChange={(e) => setFormData({ ...formData, paymentDate: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500"
              required
            />
          </div>
        </div>

        {/* Payment Method and Account */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Mode</label>
            <select
              value={formData.paymentMethod}
              onChange={(e) => {
                const method = e.target.value;
                setFormData({
                  ...formData,
                  paymentMethod: method,
                  receivingAccount: method.includes('Meezan')
                    ? 'Meezan Bank - Main Gulberg'
                    : method.includes('HBL')
                    ? 'HBL Corporate Account'
                    : method.includes('Cash')
                    ? 'Physical Cash Safe'
                    : method.includes('Jazz')
                    ? 'JazzCash Merchant Wallet'
                    : method.includes('Easy')
                    ? 'Easypaisa Merchant'
                    : method
                });
              }}
              className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500"
            >
              <option value="Meezan Bank">Meezan Bank Transfer</option>
              <option value="HBL">HBL Direct Transfer / Cheque</option>
              <option value="Bank Alfalah">Bank Alfalah</option>
              <option value="Cash">Cash in Hand (Desk Receipt)</option>
              <option value="JazzCash">JazzCash Mobile Wallet</option>
              <option value="Easypaisa">Easypaisa Wallet</option>
              <option value="Cheque">Cross Cheque</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Deposit Into Account</label>
            <input
              type="text"
              value={formData.receivingAccount}
              onChange={(e) => setFormData({ ...formData, receivingAccount: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500"
            />
          </div>
        </div>

        {/* Transaction Reference / Bank Slip */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Bank Transaction Reference / Deposit Slip / Cheque #
          </label>
          <input
            type="text"
            value={formData.transactionReference}
            onChange={(e) => setFormData({ ...formData, transactionReference: e.target.value })}
            placeholder="e.g. MEZN-TX-948210 / Cheque # 0294821"
            className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500 font-mono"
          />
        </div>

        {/* Notes */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Receipt Notes / Remarks</label>
          <textarea
            rows={2}
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            placeholder="e.g. First installment paid for Umrah 15-day quad package..."
            className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500"
          />
        </div>

        {/* Form Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-slate-300 rounded-md text-xs text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-md text-xs font-medium cursor-pointer"
          >
            {loading ? 'Recording...' : 'Record Payment Receipt'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
