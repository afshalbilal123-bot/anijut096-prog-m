import React, { useState, useEffect } from 'react';
import { Package, Plus, Search, Calendar, Users, Hotel, Check, Edit2, Trash2, ExternalLink, Printer } from 'lucide-react';
import { TourPackage } from '../../types/index.ts';
import { api } from '../../lib/api.ts';
import { formatPKR, formatDate } from '../../lib/formatters.ts';
import { Badge } from '../common/Badge.tsx';
import { WhatsAppButton } from '../common/WhatsAppButton.tsx';
import { NewPackageModal } from './NewPackageModal.tsx';
import { NewBookingModal } from './NewBookingModal.tsx';
import { PrintDocumentModal } from '../print/PrintDocumentModal.tsx';
import { useAuth } from '../../context/AuthContext.tsx';
import { useNotification } from '../../context/NotificationContext.tsx';

export const PackagesView: React.FC = () => {
  const { hasPermission } = useAuth();
  const { showToast } = useNotification();
  const [packages, setPackages] = useState<TourPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  // Modals
  const [isNewPackageOpen, setIsNewPackageOpen] = useState(false);
  const [packageToEdit, setPackageToEdit] = useState<TourPackage | null>(null);

  // Booking a package
  const [packageToBook, setPackageToBook] = useState<TourPackage | null>(null);
  const [isBookingOpen, setIsBookingOpen] = useState(false);

  // Print Package Brochure
  const [packageForPrint, setPackageForPrint] = useState<TourPackage | null>(null);
  const [isPrintOpen, setIsPrintOpen] = useState(false);

  const fetchPackages = async () => {
    setLoading(true);
    try {
      const data = await api.getPackages();
      setPackages(data);
    } catch (err: any) {
      showToast('error', 'Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPackages();
  }, []);

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Delete package "${name}"?`)) return;
    try {
      await api.deletePackage(id);
      showToast('success', 'Deleted', 'Package removed from catalog.');
      fetchPackages();
    } catch (err: any) {
      showToast('error', 'Error', err.message);
    }
  };

  const categories = ['All', 'Umrah', 'Hajj', 'International', 'Domestic'];

  const filtered = packages.filter((p) => {
    const matchesCategory = categoryFilter === 'All' || p.category === categoryFilter;
    const matchesSearch =
      p.packageName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.hotelMakkah && p.hotelMakkah.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (p.hotelMadinah && p.hotelMadinah.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight font-heading flex items-center gap-2">
            <Package className="w-6 h-6 text-emerald-600" />
            Tour & Umrah Packages Catalog
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Pre-configured Umrah groups, VIP Hajj schemes, Turkey & Dubai holiday packages with seat inventories.
          </p>
        </div>

        {hasPermission('packages', 'create') && (
          <button
            onClick={() => {
              setPackageToEdit(null);
              setIsNewPackageOpen(true);
            }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Create Package
          </button>
        )}
      </div>

      {/* Category Pills & Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex border-b border-slate-200 bg-white rounded-2xl p-1.5 shadow-xs overflow-x-auto gap-1 w-full sm:w-auto">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {cat === 'All' ? 'All Packages' : cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search packages & hotels..."
            className="w-full pl-9 pr-4 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white"
          />
        </div>
      </div>

      {/* Packages Grid */}
      {loading ? (
        <div className="py-16 text-center text-slate-400 bg-white rounded-2xl border border-slate-200">
          Loading tour packages...
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center text-slate-400 bg-white rounded-2xl border border-slate-200">
          No packages found matching current criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((pkg) => (
            <div
              key={pkg.id}
              className="bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all overflow-hidden flex flex-col group"
            >
              {/* Cover Image Banner */}
              <div className="relative h-48 w-full bg-slate-100 overflow-hidden">
                <img
                  src={pkg.coverImage || 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=800&auto=format&fit=crop&q=80'}
                  alt={pkg.packageName}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                <div className="absolute top-3 left-3 flex gap-1.5">
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-extrabold text-[10px] shadow-sm">
                    {pkg.category}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-900/80 backdrop-blur-xs text-white font-bold text-[10px]">
                    {pkg.packageType}
                  </span>
                </div>

                <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between text-white">
                  <div>
                    <span className="text-[11px] text-slate-300 block">{pkg.durationDays} Days / {pkg.durationDays - 1} Nights</span>
                    <h3 className="font-bold text-sm leading-tight drop-shadow-sm font-heading">{pkg.packageName}</h3>
                  </div>
                </div>
              </div>

              {/* Package Content */}
              <div className="p-4 flex-1 flex flex-col justify-between space-y-4 text-xs">
                {/* Accommodations */}
                {(pkg.hotelMakkah || pkg.hotelMadinah) && (
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200/60 space-y-1">
                    {pkg.hotelMakkah && (
                      <p className="text-slate-700 truncate font-semibold">
                        <span className="text-emerald-700 font-bold">Makkah:</span> {pkg.hotelMakkah}
                      </p>
                    )}
                    {pkg.hotelMadinah && (
                      <p className="text-slate-700 truncate font-semibold">
                        <span className="text-emerald-700 font-bold">Madinah:</span> {pkg.hotelMadinah}
                      </p>
                    )}
                  </div>
                )}

                {/* Inclusions checklist preview */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold text-slate-400 block uppercase tracking-wider">Package Highlights</span>
                  {pkg.inclusions?.slice(0, 3).map((inc, i) => (
                    <div key={i} className="flex items-center gap-1.5 text-slate-700">
                      <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span className="truncate">{inc}</span>
                    </div>
                  ))}
                </div>

                {/* Pricing & Seat Availability */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 block">Package Price / Person</span>
                    <span className="text-base font-extrabold text-emerald-700">{formatPKR(pkg.sellingPrice)}</span>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 block">Available Slots</span>
                    <span className="text-xs font-bold text-slate-800">
                      {pkg.availableSeats} / {pkg.totalSeats} Seats
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2 pt-1">
                  <button
                    onClick={() => {
                      setPackageToBook(pkg);
                      setIsBookingOpen(true);
                    }}
                    className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-center shadow-xs transition-colors cursor-pointer"
                  >
                    Book for Customer
                  </button>

                  <WhatsAppButton
                    phone=""
                    message={`Assalam-o-Alaikum! Check out our ${pkg.packageName} (${pkg.durationDays} Days) starting from ${formatPKR(pkg.sellingPrice)}. Contact Safir Travel for bookings.`}
                    label=""
                    size="icon"
                  />

                  <button
                    onClick={() => {
                      setPackageForPrint(pkg);
                      setIsPrintOpen(true);
                    }}
                    className="p-2 border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-emerald-700 rounded-xl transition-colors cursor-pointer"
                    title="Print Package Brochure"
                  >
                    <Printer className="w-4 h-4" />
                  </button>

                  {hasPermission('packages', 'edit') && (
                    <button
                      onClick={() => {
                        setPackageToEdit(pkg);
                        setIsNewPackageOpen(true);
                      }}
                      className="p-2 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-xl"
                      title="Edit Package"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  )}

                  {hasPermission('packages', 'delete') && (
                    <button
                      onClick={() => handleDelete(pkg.id, pkg.packageName)}
                      className="p-2 border border-slate-200 text-rose-500 hover:bg-rose-50 rounded-xl"
                      title="Delete Package"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* New / Edit Package Modal */}
      <NewPackageModal
        isOpen={isNewPackageOpen}
        onClose={() => setIsNewPackageOpen(false)}
        packageToEdit={packageToEdit}
        onSuccess={fetchPackages}
      />

      {/* Book Package Wizard */}
      {isBookingOpen && packageToBook && (
        <NewBookingModal
          isOpen={isBookingOpen}
          onClose={() => {
            setIsBookingOpen(false);
            setPackageToBook(null);
          }}
          initialServiceType={packageToBook.category === 'Hajj' ? 'Hajj' : 'Umrah'}
          selectedPackage={packageToBook}
          onSuccess={() => {
            fetchPackages();
          }}
        />
      )}

      {/* Print Package Brochure Modal */}
      {packageForPrint && (
        <PrintDocumentModal
          isOpen={isPrintOpen}
          onClose={() => {
            setIsPrintOpen(false);
            setPackageForPrint(null);
          }}
          documentType="package-brochure"
          data={packageForPrint}
          title={`Tour Brochure: ${packageForPrint.packageName}`}
        />
      )}
    </div>
  );
};
