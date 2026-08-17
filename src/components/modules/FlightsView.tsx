import React, { useState, useEffect } from 'react';
import { Plane, Plus, Search, Download, ExternalLink, Trash2, Printer } from 'lucide-react';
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

export const FlightsView: React.FC = () => {
  const { hasPermission } = useAuth();
  const { showToast } = useNotification();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isNewBookingOpen, setIsNewBookingOpen] = useState(false);
  const [inspectBookingId, setInspectBookingId] = useState<string | null>(null);
  const [printBooking, setPrintBooking] = useState<Booking | null>(null);
  const [isPrintOpen, setIsPrintOpen] = useState(false);

  const fetchFlightBookings = async () => {
    setLoading(true);
    try {
      const data = await api.getBookings();
      setBookings(data.filter((b) => b.serviceType === 'Flight'));
    } catch (err: any) {
      showToast('error', 'Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFlightBookings();
  }, []);

  const filtered = bookings.filter(
    (b) =>
      b.bookingNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (b.flightDetail?.pnr && b.flightDetail.pnr.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (b.flightDetail?.airline && b.flightDetail.airline.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight font-heading flex items-center gap-2">
            <Plane className="w-6 h-6 text-sky-600" />
            Flight Ticketing & GDS Bookings
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage international & domestic flights (PIA, Saudia, Emirates, Airblue, Fly Jinnah, Serene).
          </p>
        </div>

        {hasPermission('bookings', 'create') && (
          <button
            onClick={() => setIsNewBookingOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-sky-600 hover:bg-sky-700 text-white shadow-sm transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Issue Flight Ticket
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
            placeholder="Search Airline, GDS PNR, Passenger Name, Ticket #..."
            className="w-full pl-9 pr-4 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-sky-50/70 text-sky-950 font-bold border-b border-sky-100">
              <tr>
                <th className="py-3 px-4">GDS PNR / Booking #</th>
                <th className="py-3 px-4">Passenger / Lead Customer</th>
                <th className="py-3 px-4">Airline & Flight #</th>
                <th className="py-3 px-4">Sector & Departure</th>
                <th className="py-3 px-4 text-center">Class / Baggage</th>
                <th className="py-3 px-4 text-right">Selling (PKR)</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">Loading flight tickets...</td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">No flight bookings found.</td>
                </tr>
              ) : (
                filtered.map((b) => (
                  <tr
                    key={b.id}
                    onClick={() => setInspectBookingId(b.id)}
                    className="hover:bg-sky-50/40 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4">
                      <span className="font-mono font-extrabold text-sky-900 block text-sm">
                        {b.flightDetail?.pnr || 'NO PNR'}
                      </span>
                      <span className="text-[10px] text-slate-400">{b.bookingNumber}</span>
                    </td>

                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-900">{b.customerName}</p>
                      <p className="text-[10px] text-slate-500">{formatPakPhone(b.customerPhone)} ({b.passengersCount} Pax)</p>
                    </td>

                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-800">{b.flightDetail?.airline}</p>
                      <p className="text-[10px] text-sky-700 font-mono font-semibold">{b.flightDetail?.flightNumber}</p>
                    </td>

                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-800">
                        {b.flightDetail?.departureAirport?.split(' ')[0]} &rarr; {b.flightDetail?.arrivalAirport?.split(' ')[0]}
                      </p>
                      <p className="text-[10px] text-slate-500">{formatDate(b.travelDate)}</p>
                    </td>

                    <td className="py-3 px-4 text-center">
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold block">
                        {b.flightDetail?.cabinClass || 'Economy'}
                      </span>
                      <span className="text-[10px] text-slate-400">{b.flightDetail?.baggageAllowance || '30 KG'}</span>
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
                          message={`Assalam-o-Alaikum ${b.customerName}, your flight ticket PNR ${b.flightDetail?.pnr} (${b.flightDetail?.airline}) has been confirmed with Safir Travel.`}
                          size="icon"
                        />
                        <button
                          onClick={() => {
                            setPrintBooking(b);
                            setIsPrintOpen(true);
                          }}
                          className="p-1.5 text-slate-500 hover:text-sky-600 hover:bg-sky-50 rounded-lg transition-colors cursor-pointer"
                          title="Print E-Ticket"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setInspectBookingId(b.id)}
                          className="p-1.5 text-sky-600 hover:bg-sky-50 rounded-lg cursor-pointer"
                          title="View Ticket / E-Ticket"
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
        initialServiceType="Flight"
        onSuccess={fetchFlightBookings}
      />

      <BookingDetailModal
        isOpen={!!inspectBookingId}
        bookingId={inspectBookingId}
        onClose={() => setInspectBookingId(null)}
        onBookingUpdated={fetchFlightBookings}
      />

      {printBooking && (
        <PrintDocumentModal
          isOpen={isPrintOpen}
          onClose={() => {
            setIsPrintOpen(false);
            setPrintBooking(null);
          }}
          documentType="flight-ticket"
          data={printBooking}
          title={`Flight E-Ticket: ${printBooking.flightDetail?.pnr || printBooking.bookingNumber}`}
        />
      )}
    </div>
  );
};
