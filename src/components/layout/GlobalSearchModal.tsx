import React, { useState, useEffect } from 'react';
import { Search, X, Users, CalendarCheck, FileSpreadsheet, Receipt, Package, Plane, ArrowRight } from 'lucide-react';
import { api } from '../../lib/api.ts';
import { formatPKR, formatDate, formatCNIC } from '../../lib/formatters.ts';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectResult?: (type: string, id: string, tab: string) => void;
  onSelectCustomer?: (id: string) => void;
  onSelectBooking?: (id: string) => void;
  onNavigateTab?: (tab: string) => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  isOpen,
  onClose,
  onSelectResult,
  onSelectCustomer,
  onSelectBooking,
  onNavigateTab
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<{
    customers: any[];
    bookings: any[];
    invoices: any[];
    receipts: any[];
    packages: any[];
  }>({
    customers: [],
    bookings: [],
    invoices: [],
    receipts: [],
    packages: []
  });

  const handleItemClick = (type: string, id: string, tab: string) => {
    if (type === 'customer' && onSelectCustomer) {
      onSelectCustomer(id);
    } else if (type === 'booking' && onSelectBooking) {
      onSelectBooking(id);
    } else if (onNavigateTab) {
      onNavigateTab(tab);
    }
    if (onSelectResult) {
      onSelectResult(type, id, tab);
    }
    onClose();
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        // Toggle or open
      }
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (!searchTerm.trim()) {
      setResults({ customers: [], bookings: [], invoices: [], receipts: [], packages: [] });
      return;
    }

    const delayDebounce = setTimeout(async () => {
      setLoading(true);
      try {
        const term = searchTerm.toLowerCase();
        const [custs, bks, invs, recs, pkgs] = await Promise.all([
          api.getCustomers(),
          api.getBookings(),
          api.getInvoices(),
          api.getReceipts(),
          api.getPackages()
        ]);

        const matchedCustomers = custs.filter(
          (c) =>
            c.fullName.toLowerCase().includes(term) ||
            c.customerCode.toLowerCase().includes(term) ||
            c.cnic.includes(term) ||
            (c.passportNumber && c.passportNumber.toLowerCase().includes(term)) ||
            c.phone.includes(term)
        );

        const matchedBookings = bks.filter(
          (b) =>
            b.bookingNumber.toLowerCase().includes(term) ||
            b.customerName.toLowerCase().includes(term) ||
            b.serviceType.toLowerCase().includes(term) ||
            (b.flightDetail?.pnr && b.flightDetail.pnr.toLowerCase().includes(term))
        );

        const matchedInvoices = invs.filter(
          (i) =>
            i.invoiceNumber.toLowerCase().includes(term) ||
            i.customerName.toLowerCase().includes(term) ||
            i.bookingNumber.toLowerCase().includes(term)
        );

        const matchedReceipts = recs.filter(
          (r) =>
            r.receiptNumber.toLowerCase().includes(term) ||
            r.customerName.toLowerCase().includes(term) ||
            (r.transactionReference && r.transactionReference.toLowerCase().includes(term))
        );

        const matchedPackages = pkgs.filter(
          (p) =>
            p.packageName.toLowerCase().includes(term) ||
            p.packageCode.toLowerCase().includes(term) ||
            p.destination.toLowerCase().includes(term)
        );

        setResults({
          customers: matchedCustomers.slice(0, 4),
          bookings: matchedBookings.slice(0, 4),
          invoices: matchedInvoices.slice(0, 4),
          receipts: matchedReceipts.slice(0, 4),
          packages: matchedPackages.slice(0, 4)
        });
      } catch (err) {
        console.error('Search error', err);
      } finally {
        setLoading(false);
      }
    }, 200);

    return () => clearTimeout(delayDebounce);
  }, [searchTerm]);

  if (!isOpen) return null;

  const totalResults =
    results.customers.length +
    results.bookings.length +
    results.invoices.length +
    results.receipts.length +
    results.packages.length;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto no-print">
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" onClick={onClose} />
      <div className="flex min-h-full items-start justify-center p-4 sm:p-6 text-center sm:pt-20">
        <div className="relative transform overflow-hidden rounded-2xl bg-white text-left shadow-2xl transition-all w-full max-w-2xl border border-slate-100 flex flex-col max-h-[80vh]">
          {/* Search Input */}
          <div className="flex items-center px-4 py-3.5 border-b border-slate-100 bg-slate-50/50">
            <Search className="w-5 h-5 text-slate-400 mr-3 shrink-0" />
            <input
              type="text"
              autoFocus
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Global Search (Name, CNIC, Passport #, Booking #, PNR, Invoice #, Receipt #)..."
              className="w-full bg-transparent border-none text-slate-900 text-sm focus:outline-none focus:ring-0 placeholder:text-slate-400"
            />
            {searchTerm && (
              <button onClick={() => setSearchTerm('')} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Search Results */}
          <div className="p-4 overflow-y-auto flex-1 space-y-4">
            {loading && (
              <div className="text-center py-8 text-xs text-slate-500 font-medium">Searching records...</div>
            )}

            {!loading && searchTerm && totalResults === 0 && (
              <div className="text-center py-8 text-xs text-slate-500 font-medium">
                No matching records found for "{searchTerm}"
              </div>
            )}

            {/* Customers */}
            {results.customers.length > 0 && (
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5 px-2">
                  Customers CRM ({results.customers.length})
                </span>
                <div className="space-y-1">
                  {results.customers.map((c) => (
                    <div
                      key={c.id}
                      onClick={() => handleItemClick('customer', c.id, 'customers')}
                      className="flex items-center justify-between p-2.5 rounded-xl hover:bg-emerald-50/60 cursor-pointer transition-colors group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs shrink-0">
                          <Users className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-900 group-hover:text-emerald-800">
                            {c.fullName} ({c.customerCode})
                          </p>
                          <p className="text-[11px] text-slate-500">
                            CNIC: {formatCNIC(c.cnic)} | Passport: {c.passportNumber || 'N/A'} | {c.city}
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Bookings */}
            {results.bookings.length > 0 && (
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5 px-2">
                  Bookings ({results.bookings.length})
                </span>
                <div className="space-y-1">
                  {results.bookings.map((b) => (
                    <div
                      key={b.id}
                      onClick={() => handleItemClick('booking', b.id, 'bookings')}
                      className="flex items-center justify-between p-2.5 rounded-xl hover:bg-sky-50/60 cursor-pointer transition-colors group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-sky-100 text-sky-700 flex items-center justify-center font-bold text-xs shrink-0">
                          <CalendarCheck className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-900 group-hover:text-sky-800">
                            {b.bookingNumber} - {b.customerName} ({b.serviceType})
                          </p>
                          <p className="text-[11px] text-slate-500">
                            Travel: {formatDate(b.travelDate)} | Total: {formatPKR(b.sellingPrice)} | Remaining: {formatPKR(b.remainingAmount)}
                            {b.flightDetail?.pnr ? ` | PNR: ${b.flightDetail.pnr}` : ''}
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-sky-600 group-hover:translate-x-0.5 transition-all" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Invoices */}
            {results.invoices.length > 0 && (
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5 px-2">
                  Invoices ({results.invoices.length})
                </span>
                <div className="space-y-1">
                  {results.invoices.map((inv) => (
                    <div
                      key={inv.id}
                      onClick={() => handleItemClick('invoice', inv.id, 'invoices')}
                      className="flex items-center justify-between p-2.5 rounded-xl hover:bg-emerald-50/60 cursor-pointer transition-colors group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs shrink-0">
                          <FileSpreadsheet className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-900 group-hover:text-emerald-800">
                            {inv.invoiceNumber} - {inv.customerName}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            Amount: {formatPKR(inv.totalAmount)} | Status: {inv.paymentStatus} | Date: {formatDate(inv.date)}
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Packages */}
            {results.packages.length > 0 && (
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5 px-2">
                  Tour Packages ({results.packages.length})
                </span>
                <div className="space-y-1">
                  {results.packages.map((pkg) => (
                    <div
                      key={pkg.id}
                      onClick={() => handleItemClick('package', pkg.id, 'packages')}
                      className="flex items-center justify-between p-2.5 rounded-xl hover:bg-amber-50/60 cursor-pointer transition-colors group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-xs shrink-0">
                          <Package className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-900 group-hover:text-amber-800">
                            {pkg.packageName} ({pkg.packageCode})
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {pkg.destination} | {pkg.duration} | Rate: {formatPKR(pkg.sellingPrice)}
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-amber-600 group-hover:translate-x-0.5 transition-all" />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
