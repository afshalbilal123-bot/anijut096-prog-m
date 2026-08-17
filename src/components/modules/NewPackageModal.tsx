import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal.tsx';
import { TourPackage } from '../../types/index.ts';
import { api } from '../../lib/api.ts';
import { formatPKR } from '../../lib/formatters.ts';
import { FileUpload } from '../common/FileUpload.tsx';
import { useNotification } from '../../context/NotificationContext.tsx';

interface NewPackageModalProps {
  isOpen: boolean;
  onClose: () => void;
  packageToEdit?: TourPackage | null;
  onSuccess: () => void;
}

export const NewPackageModal: React.FC<NewPackageModalProps> = ({
  isOpen,
  onClose,
  packageToEdit,
  onSuccess
}) => {
  const { showToast } = useNotification();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    packageName: '',
    category: 'Umrah' as any,
    packageType: 'Executive' as any,
    durationDays: 14,
    pricePKR: 260000,
    sellingPrice: 295000,
    totalSeats: 30,
    availableSeats: 30,
    departureDate: '',
    returnDate: '',
    hotelMakkah: 'Pullman Zamzam Makkah (Clock Tower)',
    hotelMadinah: 'Dar Al Taqwa Madinah',
    coverImage: 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=800&auto=format&fit=crop&q=80',
    description: '',
    inclusions: [
      'Return Air Ticket (PIA / Saudia)',
      '1 Year Multiple Entry Saudi eVisa',
      'Luxury Hotels in Makkah & Madinah',
      'Complete VIP Ground Transport',
      'Historical Ziyarat in Makkah & Madinah'
    ],
    exclusions: ['Lunch and Dinner', 'Excess Baggage', 'Personal Room Expenses'],
    status: 'Active' as any
  });

  const [newInclusion, setNewInclusion] = useState('');
  const [newExclusion, setNewExclusion] = useState('');

  useEffect(() => {
    if (packageToEdit) {
      setFormData({
        packageName: packageToEdit.packageName,
        category: packageToEdit.category,
        packageType: packageToEdit.packageType,
        durationDays: packageToEdit.durationDays,
        pricePKR: packageToEdit.pricePKR,
        sellingPrice: packageToEdit.sellingPrice,
        totalSeats: packageToEdit.totalSeats,
        availableSeats: packageToEdit.availableSeats,
        departureDate: packageToEdit.departureDate || '',
        returnDate: packageToEdit.returnDate || '',
        hotelMakkah: packageToEdit.hotelMakkah || '',
        hotelMadinah: packageToEdit.hotelMadinah || '',
        coverImage: packageToEdit.coverImage || '',
        description: packageToEdit.description || '',
        inclusions: packageToEdit.inclusions || [],
        exclusions: packageToEdit.exclusions || [],
        status: packageToEdit.status
      });
    } else {
      setFormData({
        packageName: '',
        category: 'Umrah',
        packageType: 'Executive',
        durationDays: 14,
        pricePKR: 260000,
        sellingPrice: 295000,
        totalSeats: 30,
        availableSeats: 30,
        departureDate: '',
        returnDate: '',
        hotelMakkah: 'Pullman Zamzam Makkah (Clock Tower)',
        hotelMadinah: 'Dar Al Taqwa Madinah',
        coverImage: 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=800&auto=format&fit=crop&q=80',
        description: 'Complete 14-day spiritual journey with 5-star accommodations adjacent to the Haram Sharif.',
        inclusions: [
          'Return Air Ticket (PIA / Saudia)',
          '1 Year Multiple Entry Saudi eVisa',
          'Luxury Hotels in Makkah & Madinah',
          'Complete VIP Ground Transport',
          'Historical Ziyarat in Makkah & Madinah'
        ],
        exclusions: ['Lunch and Dinner', 'Excess Baggage', 'Personal Room Expenses'],
        status: 'Active'
      });
    }
  }, [packageToEdit, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.packageName) {
      showToast('error', 'Required Field', 'Please provide package name.');
      return;
    }
    setLoading(true);
    try {
      if (packageToEdit) {
        await api.updatePackage(packageToEdit.id, formData);
        showToast('success', 'Package Updated', `${formData.packageName} updated successfully.`);
      } else {
        await api.createPackage(formData);
        showToast('success', 'Package Created', `${formData.packageName} added to catalog.`);
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      showToast('error', 'Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddInclusion = () => {
    if (!newInclusion.trim()) return;
    setFormData({ ...formData, inclusions: [...formData.inclusions, newInclusion.trim()] });
    setNewInclusion('');
  };

  const handleRemoveInclusion = (idx: number) => {
    setFormData({ ...formData, inclusions: formData.inclusions.filter((_, i) => i !== idx) });
  };

  const handleAddExclusion = () => {
    if (!newExclusion.trim()) return;
    setFormData({ ...formData, exclusions: [...formData.exclusions, newExclusion.trim()] });
    setNewExclusion('');
  };

  const handleRemoveExclusion = (idx: number) => {
    setFormData({ ...formData, exclusions: formData.exclusions.filter((_, i) => i !== idx) });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={packageToEdit ? 'Edit Tour Package' : 'Create New Tour Package'}
      subtitle="Publish Umrah, Hajj or International Holidays with Pricing & Itinerary"
      maxWidth="3xl"
      actions={
        <>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="package-form"
            disabled={loading}
            className="px-6 py-2 text-xs font-bold text-white bg-emerald-600 rounded-xl hover:bg-emerald-700 disabled:opacity-50 shadow-md cursor-pointer"
          >
            {loading ? 'Saving...' : packageToEdit ? 'Update Package' : 'Publish Package'}
          </button>
        </>
      }
    >
      <form id="package-form" onSubmit={handleSubmit} className="space-y-4 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label className="font-semibold block mb-1">Package Title *</label>
            <input
              type="text"
              required
              value={formData.packageName}
              onChange={(e) => setFormData({ ...formData, packageName: e.target.value })}
              placeholder="e.g. 14 Days Ramadan Executive Umrah Package"
              className="w-full p-2 border border-slate-300 rounded-xl bg-white font-bold text-slate-900"
            />
          </div>

          <div>
            <label className="font-semibold block mb-1">Category</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
              className="w-full p-2 border border-slate-300 rounded-xl bg-white"
            >
              <option value="Umrah">Umrah Group</option>
              <option value="Hajj">Hajj Package</option>
              <option value="International">International Holiday</option>
              <option value="Domestic">Pakistan Domestic Tour</option>
              <option value="Custom">Custom Group</option>
            </select>
          </div>

          <div>
            <label className="font-semibold block mb-1">Package Tier / Class</label>
            <select
              value={formData.packageType}
              onChange={(e) => setFormData({ ...formData, packageType: e.target.value as any })}
              className="w-full p-2 border border-slate-300 rounded-xl bg-white"
            >
              <option value="Economy">Economy</option>
              <option value="Standard">Standard</option>
              <option value="Executive">Executive 4-Star</option>
              <option value="VIP">VIP 5-Star Haram View</option>
            </select>
          </div>

          <div>
            <label className="font-semibold block mb-1">Duration (Days)</label>
            <input
              type="number"
              value={formData.durationDays}
              onChange={(e) => setFormData({ ...formData, durationDays: Number(e.target.value) })}
              className="w-full p-2 border border-slate-300 rounded-xl bg-white font-bold"
            />
          </div>

          <div>
            <label className="font-semibold block mb-1">Total Group Seats</label>
            <input
              type="number"
              value={formData.totalSeats}
              onChange={(e) => setFormData({ ...formData, totalSeats: Number(e.target.value) })}
              className="w-full p-2 border border-slate-300 rounded-xl bg-white"
            />
          </div>

          <div>
            <label className="font-semibold block mb-1">Cost Price (PKR)</label>
            <input
              type="number"
              value={formData.pricePKR}
              onChange={(e) => setFormData({ ...formData, pricePKR: Number(e.target.value) })}
              className="w-full p-2 border border-slate-300 rounded-xl bg-white font-bold"
            />
          </div>

          <div>
            <label className="font-semibold block mb-1 text-emerald-700">Selling Price / Head (PKR) *</label>
            <input
              type="number"
              required
              value={formData.sellingPrice}
              onChange={(e) => setFormData({ ...formData, sellingPrice: Number(e.target.value) })}
              className="w-full p-2 border border-emerald-500 rounded-xl bg-emerald-50 font-extrabold text-emerald-900 text-sm"
            />
          </div>

          <div>
            <label className="font-semibold block mb-1">Departure Date</label>
            <input
              type="date"
              value={formData.departureDate}
              onChange={(e) => setFormData({ ...formData, departureDate: e.target.value })}
              className="w-full p-2 border border-slate-300 rounded-xl bg-white"
            />
          </div>
        </div>

        {/* Hotels / Accommodations */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
          <div>
            <label className="font-semibold block mb-1">Makkah Accommodation</label>
            <input
              type="text"
              value={formData.hotelMakkah}
              onChange={(e) => setFormData({ ...formData, hotelMakkah: e.target.value })}
              placeholder="Pullman Zamzam / Swissotel"
              className="w-full p-2 border border-slate-300 rounded-xl bg-white"
            />
          </div>
          <div>
            <label className="font-semibold block mb-1">Madinah Accommodation</label>
            <input
              type="text"
              value={formData.hotelMadinah}
              onChange={(e) => setFormData({ ...formData, hotelMadinah: e.target.value })}
              placeholder="Dar Al Taqwa / Pullman Madinah"
              className="w-full p-2 border border-slate-300 rounded-xl bg-white"
            />
          </div>
        </div>

        {/* Cover Image Upload / Selection */}
        <div>
          <label className="font-semibold block mb-1">Cover Photo (Upload Image File or URL)</label>
          <div className="space-y-2">
            <FileUpload
              onUploadComplete={({ fileUrl }) => setFormData({ ...formData, coverImage: fileUrl })}
              label="Upload Custom Package Flyer / Photo"
            />
            <input
              type="text"
              value={formData.coverImage}
              onChange={(e) => setFormData({ ...formData, coverImage: e.target.value })}
              placeholder="Image URL..."
              className="w-full p-2 border border-slate-300 rounded-xl bg-white text-[11px]"
            />
          </div>
        </div>

        {/* Inclusions */}
        <div>
          <label className="font-semibold block mb-1 text-slate-900">Package Inclusions</label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={newInclusion}
              onChange={(e) => setNewInclusion(e.target.value)}
              placeholder="Add inclusion item..."
              className="flex-1 p-2 border border-slate-300 rounded-xl bg-white"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddInclusion();
                }
              }}
            />
            <button
              type="button"
              onClick={handleAddInclusion}
              className="px-3 py-2 bg-emerald-600 text-white rounded-xl font-bold"
            >
              Add
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {formData.inclusions.map((item, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-[11px] font-semibold border border-emerald-200"
              >
                {item}
                <button
                  type="button"
                  onClick={() => handleRemoveInclusion(idx)}
                  className="hover:text-rose-600"
                >
                  &times;
                </button>
              </span>
            ))}
          </div>
        </div>
      </form>
    </Modal>
  );
};
