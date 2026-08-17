import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Plus,
  Filter,
  Download,
  Phone,
  Mail,
  MapPin,
  ExternalLink,
  Edit2,
  Trash2,
  MoreVertical,
  Landmark,
  FileText,
  Printer
} from 'lucide-react';
import { Customer } from '../../types/index.ts';
import { api } from '../../lib/api.ts';
import { formatPKR, formatDate, formatCNIC, formatPakPhone } from '../../lib/formatters.ts';
import { Badge } from '../common/Badge.tsx';
import { WhatsAppButton } from '../common/WhatsAppButton.tsx';
import { NewCustomerModal } from './NewCustomerModal.tsx';
import { CustomerDetailModal } from './CustomerDetailModal.tsx';
import { PrintDocumentModal } from '../print/PrintDocumentModal.tsx';
import { useNotification } from '../../context/NotificationContext.tsx';
import { useAuth } from '../../context/AuthContext.tsx';

export const CustomersView: React.FC = () => {
  const { showToast } = useNotification();
  const { hasPermission } = useAuth();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [cityFilter, setCityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Modals state
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [customerToEdit, setCustomerToEdit] = useState<Customer | null>(null);
  const [inspectCustomerId, setInspectCustomerId] = useState<string | null>(null);
  const [printCustomer, setPrintCustomer] = useState<Customer | null>(null);
  const [isPrintOpen, setIsPrintOpen] = useState(false);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const data = await api.getCustomers();
      setCustomers(data);
    } catch (err: any) {
      showToast('error', 'Failed to load customers', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete customer "${name}"?`)) return;
    try {
      await api.deleteCustomer(id);
      showToast('success', 'Customer Deleted', `${name} has been removed.`);
      fetchCustomers();
    } catch (err: any) {
      showToast('error', 'Delete Failed', err.message);
    }
  };

  const exportCSV = () => {
    const headers = ['Customer Code', 'Full Name', 'Phone', 'CNIC', 'Passport', 'City', 'Status'];
    const rows = filteredCustomers.map((c) => [
      c.customerCode,
      `"${c.fullName}"`,
      `"${c.phone}"`,
      `"${c.cnic}"`,
      `"${c.passportNumber || ''}"`,
      `"${c.city}"`,
      c.status
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `safir_customers_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const cities = ['All', ...Array.from(new Set(customers.map((c) => c.city).filter(Boolean)))];

  const filteredCustomers = customers.filter((c) => {
    const matchesSearch =
      c.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.customerCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.cnic.includes(searchTerm) ||
      (c.passportNumber && c.passportNumber.toLowerCase().includes(searchTerm.toLowerCase())) ||
      c.phone.includes(searchTerm);

    const matchesCity = cityFilter === 'All' || c.city === cityFilter;
    const matchesStatus = statusFilter === 'All' || c.status === statusFilter;

    return matchesSearch && matchesCity && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight font-heading">
            Customers & Pilgrims CRM
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage customer records, bank accounts, passport scans, CNIC, and communication.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={exportCSV}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors shadow-xs"
          >
            <Download className="w-4 h-4 text-slate-500" />
            Export CSV
          </button>
          {hasPermission('customers', 'create') && (
            <button
              onClick={() => {
                setCustomerToEdit(null);
                setIsNewModalOpen(true);
              }}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Register Customer
            </button>
          )}
        </div>
      </div>

      {/* Filters & Search Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by Name, CNIC, Passport #, Mobile Phone, Code..."
            className="w-full pl-9 pr-4 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white text-slate-700"
          >
            {cities.map((city) => (
              <option key={city} value={city}>
                City: {city}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white text-slate-700"
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Code / Customer</th>
                <th className="py-3 px-4">CNIC & Passport</th>
                <th className="py-3 px-4">Phone & City</th>
                <th className="py-3 px-4 text-center">Bank Accounts</th>
                <th className="py-3 px-4 text-center">Docs</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    Loading customer database...
                  </td>
                </tr>
              ) : filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    No customers found matching your criteria.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((customer) => (
                  <tr
                    key={customer.id}
                    onClick={() => setInspectCustomerId(customer.id)}
                    className="hover:bg-slate-50/70 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-xs shrink-0">
                          {customer.fullName.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900">{customer.fullName}</p>
                          <span className="text-[10px] text-emerald-700 font-semibold">{customer.customerCode}</span>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-800">CNIC: {formatCNIC(customer.cnic)}</p>
                      <p className="text-[11px] text-slate-500">
                        Passport: {customer.passportNumber || 'Not Specified'}
                      </p>
                    </td>

                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-800">{formatPakPhone(customer.phone)}</p>
                      <p className="text-[11px] text-slate-500">{customer.city}</p>
                    </td>

                    <td className="py-3 px-4 text-center">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-semibold">
                        <Landmark className="w-3 h-3 text-slate-500" />
                        {customer.customerBankAccounts?.length || 0}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-center">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-semibold">
                        <FileText className="w-3 h-3 text-slate-500" />
                        {customer.documents?.length || 0}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-center">
                      <Badge status={customer.status} size="sm" />
                    </td>

                    <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        <WhatsAppButton
                          phone={customer.phone}
                          message={`Assalam-o-Alaikum ${customer.fullName}! Greetings from Safir Travel & Tours.`}
                          size="icon"
                        />
                        <button
                          onClick={() => {
                            setPrintCustomer(customer);
                            setIsPrintOpen(true);
                          }}
                          className="p-1.5 text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                          title="Print Customer Profile / Ledger"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                        {hasPermission('customers', 'edit') && (
                          <button
                            onClick={() => {
                              setCustomerToEdit(customer);
                              setIsNewModalOpen(true);
                            }}
                            className="p-1.5 text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors"
                            title="Edit Customer"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                        )}
                        {hasPermission('customers', 'delete') && (
                          <button
                            onClick={() => handleDelete(customer.id, customer.fullName)}
                            className="p-1.5 text-slate-400 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors"
                            title="Delete Customer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      <NewCustomerModal
        isOpen={isNewModalOpen}
        onClose={() => setIsNewModalOpen(false)}
        customerToEdit={customerToEdit}
        onSuccess={() => {
          fetchCustomers();
        }}
      />

      <CustomerDetailModal
        isOpen={!!inspectCustomerId}
        customerId={inspectCustomerId}
        onClose={() => setInspectCustomerId(null)}
        onEditCustomer={(cust) => {
          setInspectCustomerId(null);
          setCustomerToEdit(cust);
          setIsNewModalOpen(true);
        }}
      />

      {printCustomer && (
        <PrintDocumentModal
          isOpen={isPrintOpen}
          onClose={() => {
            setIsPrintOpen(false);
            setPrintCustomer(null);
          }}
          documentType="customer-profile"
          data={printCustomer}
          title={`Customer Ledger: ${printCustomer.fullName}`}
        />
      )}
    </div>
  );
};
