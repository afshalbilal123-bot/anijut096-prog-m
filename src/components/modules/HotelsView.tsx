import React, { useState, useEffect } from 'react';
import { Building, Plus, Search, ExternalLink, Printer } from 'lucide-react';
import { Booking } from '../../types/index.ts';
import { api } from '../../lib/api.ts';
import { formatPKR, formatDate, formatPakPhone } from '../../lib/formatters.ts';
import { Badge } from '../common/Badge.tsx';
import { WhatsAppButton } from '../common/WhatsAppButton.tsx';
import { NewBookingModal } from './NewBookingModal.tsx';
import { BookingDetailModal } from './BookingDetailModal.tsx';
import { PrintDocumentModal } from '../print/PrintDocumentModal.tsx';
import { useAuth } from '../../context/AuthContext.tsx';
import { useNotification } from '../../context/NotificationContext.tsx';

export const HotelsView: React.FC = () => {
  const { hasPermission } = useAuth();
  const { showToast } = useNotification();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isNewBookingOpen, setIsNewBookingOpen] = useState(false);
  const [inspectBookingId, setInspectBookingId] = useState<string | null>(null);
  const [printBooking, setPrintBooking] = useState<Booking | null>(null);
  const [isPrintOpen, setIsPrintOpen] = useState(false);

  const fetchHotelBookings = async () => {
    setLoading(true);
    try {
      const data = await api.getBookings();
      setBookings(data.filter((b) => b.serviceType === 'Hotel'));
    } catch (err: any) {
      showToast('error', 'Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHotelBookings();
  }, []);

  const filtered = bookings.filter(
    (b) =>
      b.bookingNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (b.hotelDetail?.hotelName && b.hotelDetail.hotelName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (b.hotelDetail?.city && b.hotelDetail.city.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight font-heading flex items-center gap-2">
            <Building className="w-6 h-6 text-indigo-600" />
            Hotel Bookings & Accommodations
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Reservations in Makkah, Madinah, Dubai, Istanbul, London, Islamabad, and worldwide.
          </p>
        </div>

        {hasPermission('bookings', 'create') && (
          <button
            onClick={() => setIsNewBookingOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Book Hotel Room
          </button>
        )}
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search Hotel Name, City, Guest Name, Booking #..."
            className="w-full pl-9 pr-4 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-indigo-50/70 text-indigo-950 font-bold border-b border-indigo-100">
              <tr>
                <th className="py-3 px-4">Booking #</th>
                <th className="py-3 px-4">Guest Name & Contacts</th>
                <th className="py-3 px-4">Hotel & City</th>
                <th className="py-3 px-4">Room Type & Meal</th>
                <th className="py-3 px-4">Check-in Date</th>
                <th className="py-3 px-4 text-right">Total (PKR)</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">Loading hotel reservations...</td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">No hotel bookings recorded.</td>
                </tr>
              ) : (
                filtered.map((b) => (
                  <tr
                    key={b.id}
                    onClick={() => setInspectBookingId(b.id)}
                    className="hover:bg-indigo-50/40 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4">
                      <span className="font-extrabold text-slate-900 block">{b.bookingNumber}</span>
                      <span className="text-[10px] text-slate-400">{formatDate(b.createdAt)}</span>
                    </td>

                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-900">{b.customerName}</p>
                      <p className="text-[10px] text-slate-500">{formatPakPhone(b.customerPhone)}</p>
                    </td>

                    <td className="py-3 px-4">
                      <p className="font-bold text-indigo-900">{b.hotelDetail?.hotelName || 'Hotel Booking'}</p>
                      <p className="text-[10px] text-slate-500">{b.hotelDetail?.city}</p>
                    </td>

                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-800">{b.hotelDetail?.roomType || 'Standard'}</p>
                      <p className="text-[10px] text-slate-500">{b.hotelDetail?.mealPlan || 'Bed & Breakfast'}</p>
                    </td>

                    <td className="py-3 px-4 font-medium text-slate-700">
                      {formatDate(b.travelDate)}
                    </td>

                    <td className="py-3 px-4 text-right font-extrabold text-slate-900">
                      {formatPKR(b.sellingPrice)}
                    </td>

                    <td className="py-3 px-4 text-center">
                      <Badge status={b.status} size="sm" />
                    </td>

                    <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        <WhatsAppButton
                          phone={b.customerPhone}
                          message={`Assalam-o-Alaikum ${b.customerName}, confirmation regarding your hotel stay (${b.hotelDetail?.hotelName}) from Safir Travel.`}
                          size="icon"
                        />
                        <button
                          onClick={() => {
                            setPrintBooking(b);
                            setIsPrintOpen(true);
                          }}
                          className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                          title="Print Hotel Voucher"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setInspectBookingId(b.id)}
                          className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg cursor-pointer"
                        >
                          <ExternalLink className="w-4 h-4" />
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

      <NewBookingModal
        isOpen={isNewBookingOpen}
        onClose={() => setIsNewBookingOpen(false)}
        initialServiceType="Hotel"
        onSuccess={fetchHotelBookings}
      />

      <BookingDetailModal
        isOpen={!!inspectBookingId}
        bookingId={inspectBookingId}
        onClose={() => setInspectBookingId(null)}
        onBookingUpdated={fetchHotelBookings}
      />

      {printBooking && (
        <PrintDocumentModal
          isOpen={isPrintOpen}
          onClose={() => {
            setIsPrintOpen(false);
            setPrintBooking(null);
          }}
          documentType="hotel-voucher"
          data={printBooking}
          title={`Hotel Voucher: ${printBooking.hotelDetail?.hotelName || printBooking.bookingNumber}`}
        />
      )}
    </div>
  );
};
