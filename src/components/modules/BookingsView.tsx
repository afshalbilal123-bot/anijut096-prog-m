import React, { useState, useEffect } from 'react';
import {
  CalendarCheck,
  Search,
  Plus,
  Filter,
  Download,
  Plane,
  Moon,
  Building,
  FileCheck,
  Car,
  Package,
  Trash2,
  Edit,
  ExternalLink,
  Printer,
  Compass
} from 'lucide-react';
import { Booking, ServiceType } from '../../types/index.ts';
import { api } from '../../lib/api.ts';
import { formatPKR, formatDate, formatCNIC, formatPakPhone, getServiceColorClass } from '../../lib/formatters.ts';
import { Badge } from '../common/Badge.tsx';
import { WhatsAppButton } from '../common/WhatsAppButton.tsx';
import { NewBookingModal } from './NewBookingModal.tsx';
import { BookingDetailModal } from './BookingDetailModal.tsx';
import { useNotification } from '../../context/NotificationContext.tsx';
import { useAuth } from '../../context/AuthContext.tsx';

interface BookingsViewProps {
  initialServiceFilter?: ServiceType | 'All';
}

export const BookingsView: React.FC<BookingsViewProps> = ({
  initialServiceFilter = 'All'
}) => {
  const { showToast } = useNotification();
  const { hasPermission } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedService, setSelectedService] = useState<string>(initialServiceFilter);
  const [statusFilter, setStatusFilter] = useState('All');

  // Modals
  const [isNewBookingOpen, setIsNewBookingOpen] = useState(false);
  const [inspectBookingId, setInspectBookingId] = useState<string | null>(null);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const data = await api.getBookings();
      setBookings(data);
    } catch (err: any) {
      showToast('error', 'Error', err.message || 'Failed to fetch bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleDelete = async (id: string, number: string) => {
    if (!window.confirm(`Delete booking ${number}?`)) return;
    try {
      await api.deleteBooking(id);
      showToast('success', 'Booking Deleted', `${number} removed.`);
      fetchBookings();
    } catch (err: any) {
      showToast('error', 'Delete Failed', err.message);
    }
  };

  const exportCSV = () => {
    const headers = ['Booking #', 'Customer', 'Phone', 'Service', 'Travel Date', 'Selling PKR', 'Paid PKR', 'Remaining PKR', 'Status'];
    const rows = filteredBookings.map((b) => [
      b.bookingNumber,
      `"${b.customerName}"`,
      `"${b.customerPhone}"`,
      b.serviceType,
      b.travelDate,
      b.sellingPrice,
      b.paidAmount,
      b.remainingAmount,
      b.status
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `safir_bookings_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const services = ['All', 'Umrah', 'Hajj', 'Flight', 'Hotel', 'Visa', 'Transport', 'Tour Package'];

  const filteredBookings = bookings.filter((b) => {
    const matchesSearch =
      b.bookingNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.customerPhone.includes(searchTerm) ||
      (b.flightDetail?.pnr && b.flightDetail.pnr.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesService = selectedService === 'All' || b.serviceType === selectedService;
    const matchesStatus = statusFilter === 'All' || b.status === statusFilter;

    return matchesSearch && matchesService && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight font-heading">
            Travel Bookings Management
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Unified reservation engine for Umrah, Hajj, Flights, Hotels, Visas, Transport, and Tour Packages.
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

          {hasPermission('bookings', 'create') && (
            <button
              onClick={() => setIsNewBookingOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              New Booking
            </button>
          )}
        </div>
      </div>

      {/* Service Tabs Toolbar */}
      <div className="flex border-b border-slate-200 bg-white rounded-2xl p-1.5 shadow-xs overflow-x-auto gap-1">
        {services.map((srv) => (
          <button
            key={srv}
            onClick={() => setSelectedService(srv)}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
              selectedService === srv
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            {srv === 'All' ? 'All Services' : srv}
          </button>
        ))}
      </div>

      {/* Search & Status Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search Booking #, Customer Name, PNR, Phone..."
            className="w-full pl-9 pr-4 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white text-slate-700 w-full sm:w-auto"
        >
          <option value="All">All Statuses</option>
          <option value="Inquiry">Inquiry</option>
          <option value="Reserved">Reserved</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Ticketed">Ticketed / Issued</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      {/* Bookings Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Booking #</th>
                <th className="py-3 px-4">Customer & Phone</th>
                <th className="py-3 px-4">Service & PNR</th>
                <th className="py-3 px-4">Travel Date</th>
                <th className="py-3 px-4 text-right">Selling (PKR)</th>
                <th className="py-3 px-4 text-right">Remaining (PKR)</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    Loading travel bookings...
                  </td>
                </tr>
              ) : filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    No bookings found matching current filters.
                  </td>
                </tr>
              ) : (
                filteredBookings.map((b) => (
                  <tr
                    key={b.id}
                    onClick={() => setInspectBookingId(b.id)}
                    className="hover:bg-slate-50/70 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4">
                      <span className="font-extrabold text-slate-900 block">{b.bookingNumber}</span>
                      <span className="text-[10px] text-slate-400">{formatDate(b.createdAt)}</span>
                    </td>

                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-800">{b.customerName}</p>
                      <p className="text-[11px] text-slate-500">{formatPakPhone(b.customerPhone)}</p>
                    </td>

                    <td className="py-3 px-4">
                      <span className={`inline-block px-2 py-0.5 rounded-md font-bold text-[11px] border ${getServiceColorClass(b.serviceType)}`}>
                        {b.serviceType}
                      </span>
                      {b.flightDetail?.pnr && (
                        <span className="block text-[10px] font-mono text-sky-800 font-bold mt-0.5">
                          PNR: {b.flightDetail.pnr}
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-4 text-slate-700 font-medium">
                      {formatDate(b.travelDate)}
                    </td>

                    <td className="py-3 px-4 text-right font-extrabold text-slate-900">
                      {formatPKR(b.sellingPrice)}
                    </td>

                    <td className="py-3 px-4 text-right font-bold">
                      {b.remainingAmount > 0 ? (
                        <span className="text-rose-600">{formatPKR(b.remainingAmount)}</span>
                      ) : (
                        <span className="text-emerald-600">Paid In Full</span>
                      )}
                    </td>

                    <td className="py-3 px-4 text-center">
                      <Badge status={b.status} size="sm" />
                    </td>

                    <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        <WhatsAppButton
                          phone={b.customerPhone}
                          message={`Assalam-o-Alaikum ${b.customerName}, update regarding your ${b.serviceType} booking #${b.bookingNumber} with Safir Travel.`}
                          size="icon"
                        />
                        <button
                          onClick={() => setInspectBookingId(b.id)}
                          className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors"
                          title="Inspect Booking & Print"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </button>
                        {hasPermission('bookings', 'delete') && (
                          <button
                            onClick={() => handleDelete(b.id, b.bookingNumber)}
                            className="p-1.5 text-slate-400 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors"
                            title="Delete Booking"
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

      {/* New Booking Wizard */}
      <NewBookingModal
        isOpen={isNewBookingOpen}
        onClose={() => setIsNewBookingOpen(false)}
        initialServiceType={selectedService === 'All' ? 'Umrah' : (selectedService as ServiceType)}
        onSuccess={() => {
          fetchBookings();
        }}
      />

      {/* Booking Detail Modal */}
      <BookingDetailModal
        isOpen={!!inspectBookingId}
        bookingId={inspectBookingId}
        onClose={() => setInspectBookingId(null)}
        onBookingUpdated={() => {
          fetchBookings();
        }}
      />
    </div>
  );
};
