import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal.tsx';
import {
  Booking,
  Customer,
  ServiceType,
  Passenger,
  CompanyBankAccount,
  TourPackage
} from '../../types/index.ts';
import { api } from '../../lib/api.ts';
import { formatPKR } from '../../lib/formatters.ts';
import { Plus, Trash2, Users, Plane, Moon, Building, FileCheck, Car, Package, Compass } from 'lucide-react';
import { useNotification } from '../../context/NotificationContext.tsx';
import { useAuth } from '../../context/AuthContext.tsx';

interface NewBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (booking: Booking) => void;
  initialServiceType?: ServiceType;
  selectedPackage?: TourPackage | null;
}

export const NewBookingModal: React.FC<NewBookingModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  initialServiceType = 'Umrah',
  selectedPackage
}) => {
  const { showToast } = useNotification();
  const { currentUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [bankAccounts, setBankAccounts] = useState<CompanyBankAccount[]>([]);
  const [packages, setPackages] = useState<TourPackage[]>([]);

  // Selected Service
  const [serviceType, setServiceType] = useState<ServiceType>(initialServiceType);

  // Customer selection
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [travelDate, setTravelDate] = useState(new Date().toISOString().slice(0, 10));
  const [returnDate, setReturnDate] = useState('');

  // Financials
  const [netCost, setNetCost] = useState<number>(selectedPackage?.pricePKR || 0);
  const [sellingPrice, setSellingPrice] = useState<number>(selectedPackage?.sellingPrice || 0);
  const [initialPayment, setInitialPayment] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'Bank Transfer' | 'Easypaisa' | 'JazzCash' | 'Cheque'>('Bank Transfer');
  const [selectedCompanyBankId, setSelectedCompanyBankId] = useState('');
  const [trxRef, setTrxRef] = useState('');
  const [supplierName, setSupplierName] = useState('PIA / Ground Handling');
  const [notes, setNotes] = useState('');

  // Passengers
  const [passengers, setPassengers] = useState<Passenger[]>([
    {
      title: 'Mr',
      fullName: '',
      passengerType: 'Adult',
      passportNumber: '',
      cnic: '',
      seatNumber: ''
    }
  ]);

  // Dynamic Service Specific Fields
  const [flightDetail, setFlightDetail] = useState({
    airline: 'PIA (Pakistan International Airlines)',
    pnr: '',
    ticketNumber: '',
    flightNumber: 'PK-739',
    departureAirport: 'LHE - Lahore Allama Iqbal',
    arrivalAirport: 'JED - Jeddah King Abdulaziz',
    departureDateTime: '',
    arrivalDateTime: '',
    returnFlightNumber: 'PK-740',
    returnDepartureAirport: 'MED - Madinah Prince Mohammad',
    returnArrivalAirport: 'LHE - Lahore Allama Iqbal',
    returnDepartureDateTime: '',
    returnArrivalDateTime: '',
    cabinClass: 'Economy' as any,
    baggageAllowance: '30 KG + 7 KG Hand Carry'
  });

  const [umrahDetail, setUmrahDetail] = useState({
    packageType: selectedPackage?.packageType || 'Executive',
    makkahHotel: selectedPackage?.hotelMakkah || 'Pullman ZamZam Makkah (Clock Tower)',
    makkahNights: 7,
    makkahRoomType: 'Sharing Quad (4 Beds)',
    madinahHotel: selectedPackage?.hotelMadinah || 'Dar Al Taqwa Madinah (Front of Haram)',
    madinahNights: 7,
    madinahRoomType: 'Sharing Quad (4 Beds)',
    transportIncluded: true,
    transportRoute: 'Jeddah Airport -> Makkah Hotel -> Madinah Hotel -> Madinah Airport',
    visaIncluded: true,
    ziyaratIncluded: true,
    foodIncluded: false
  });

  const [hajjDetail, setHajjDetail] = useState({
    hajjScheme: 'Private Non-Shifting VIP',
    maktabNumber: 'Maktab # 34 (Zone A)',
    aziziyaBuilding: 'Safir Executive Tower, Aziziya Janubiah',
    makkahHotel: 'Swissotel Makkah',
    madinahHotel: 'Pullman Zamzam Madinah',
    tentNumberMina: 'A-21 Mina VIP Tent',
    qurbaniIncluded: true
  });

  const [hotelDetail, setHotelDetail] = useState({
    hotelName: 'Makkah Clock Royal Tower, A Fairmont Hotel',
    city: 'Makkah',
    checkInDate: '',
    checkOutDate: '',
    numberOfNights: 5,
    roomType: 'Deluxe Haram View Double',
    mealPlan: 'Bed & Breakfast',
    confirmationNumber: ''
  });

  const [visaDetail, setVisaDetail] = useState({
    country: 'Saudi Arabia',
    visaType: 'Umrah Tourist eVisa (1 Year Multiple Entry)',
    processingType: 'Standard (24-48 Hours)',
    submissionDate: new Date().toISOString().slice(0, 10),
    expectedDate: '',
    embassyReferenceNumber: ''
  });

  const [transportDetail, setTransportDetail] = useState({
    vehicleType: 'GMC Yukon XL / Suburban (7 Seater VIP)',
    route: 'Jeddah International Airport to Makkah Hotel',
    pickupLocation: 'Jeddah Airport Terminal 1',
    dropoffLocation: 'Makkah Clock Tower Hotel',
    driverName: 'Brother Tariq (Saudi Ground Captain)',
    driverPhone: '+966 50 123 4567'
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [cList, bList, pList] = await Promise.all([
          api.getCustomers(),
          api.getCompanyBankAccounts(),
          api.getPackages()
        ]);
        setCustomers(cList);
        setBankAccounts(bList);
        setPackages(pList);
        if (cList.length > 0 && !selectedCustomerId) {
          setSelectedCustomerId(cList[0].id);
          // auto fill passenger 1
          setPassengers([
            {
              title: cList[0].gender === 'Female' ? 'Mrs' : 'Mr',
              fullName: cList[0].fullName,
              passengerType: 'Adult',
              passportNumber: cList[0].passportNumber || '',
              cnic: cList[0].cnic || ''
            }
          ]);
        }
        if (bList.length > 0) {
          setSelectedCompanyBankId(bList[0].id);
        }
      } catch (err) {
        console.error(err);
      }
    };
    if (isOpen) {
      fetchData();
    }
  }, [isOpen]);

  // Update selected customer details
  const handleCustomerChange = (cId: string) => {
    setSelectedCustomerId(cId);
    const found = customers.find((c) => c.id === cId);
    if (found) {
      setPassengers((prev) => [
        {
          ...prev[0],
          fullName: found.fullName,
          passportNumber: found.passportNumber || '',
          cnic: found.cnic || '',
          title: found.gender === 'Female' ? 'Mrs' : 'Mr'
        },
        ...prev.slice(1)
      ]);
    }
  };

  const handleAddPassenger = () => {
    setPassengers([
      ...passengers,
      {
        title: 'Mr',
        fullName: '',
        passengerType: 'Adult',
        passportNumber: '',
        cnic: '',
        seatNumber: ''
      }
    ]);
  };

  const handleRemovePassenger = (index: number) => {
    if (passengers.length === 1) return;
    setPassengers(passengers.filter((_, i) => i !== index));
  };

  const handlePassengerChange = (index: number, field: keyof Passenger, value: string) => {
    const updated = [...passengers];
    updated[index] = { ...updated[index], [field]: value };
    setPassengers(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomerId) {
      showToast('error', 'Select Customer', 'Please select a customer for this booking.');
      return;
    }
    if (sellingPrice <= 0) {
      showToast('error', 'Invalid Selling Price', 'Please enter a valid selling price in PKR.');
      return;
    }

    const customer = customers.find((c) => c.id === selectedCustomerId);
    if (!customer) return;

    setLoading(true);
    try {
      const remaining = Math.max(0, sellingPrice - initialPayment);
      const paymentStatus =
        initialPayment >= sellingPrice
          ? 'Paid'
          : initialPayment > 0
          ? 'Partially Paid'
          : 'Unpaid';

      const bookingPayload: any = {
        customerId: customer.id,
        customerName: customer.fullName,
        customerPhone: customer.phone,
        customerCnic: customer.cnic,
        serviceType,
        packageId: selectedPackage?.id,
        packageName: selectedPackage?.packageName,
        status: 'Confirmed',
        travelDate,
        returnDate: returnDate || undefined,
        passengersCount: passengers.length,
        passengers,
        netCost,
        sellingPrice,
        discount: 0,
        paidAmount: initialPayment,
        remainingAmount: remaining,
        paymentStatus,
        supplierName,
        notes,
        createdBy: currentUser?.name || 'Agent',
        flightDetail: serviceType === 'Flight' ? flightDetail : undefined,
        umrahDetail: serviceType === 'Umrah' ? umrahDetail : undefined,
        hajjDetail: serviceType === 'Hajj' ? hajjDetail : undefined,
        hotelDetail: serviceType === 'Hotel' ? hotelDetail : undefined,
        visaDetail: serviceType === 'Visa' ? visaDetail : undefined,
        transportDetail: serviceType === 'Transport' ? transportDetail : undefined
      };

      const createdBooking = await api.createBooking(bookingPayload);

      // If initial payment was made, record payment ledger & receipt automatically
      if (initialPayment > 0) {
        const bank = bankAccounts.find((b) => b.id === selectedCompanyBankId);
        await api.createPayment({
          bookingId: createdBooking.id,
          bookingNumber: createdBooking.bookingNumber,
          customerId: customer.id,
          customerName: customer.fullName,
          amount: initialPayment,
          paymentMethod,
          companyBankAccountId: selectedCompanyBankId,
          companyBankAccountName: bank?.bankName,
          transactionReference: trxRef || `INIT-${Date.now().toString().slice(-6)}`,
          date: new Date().toISOString().slice(0, 10),
          notes: 'Advance booking payment received',
          recordedBy: currentUser?.name || 'Accounts'
        });
      }

      showToast('success', 'Booking Confirmed', `Booking ${createdBooking.bookingNumber} created successfully.`);
      onSuccess(createdBooking);
      onClose();
    } catch (err: any) {
      showToast('error', 'Booking Failed', err.message || 'Could not create booking.');
    } finally {
      setLoading(false);
    }
  };

  const serviceIcons = [
    { type: 'Umrah', icon: Moon, label: 'Umrah Package' },
    { type: 'Hajj', icon: Compass, label: 'Hajj Group' },
    { type: 'Flight', icon: Plane, label: 'Flight Ticket' },
    { type: 'Hotel', icon: Building, label: 'Hotel Booking' },
    { type: 'Visa', icon: FileCheck, label: 'Visa Processing' },
    { type: 'Transport', icon: Car, label: 'Transport / Fleet' },
    { type: 'Tour Package', icon: Package, label: 'Custom Tour' },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create New Travel Booking"
      subtitle="Complete Booking Wizard with Service Details, Passengers & Initial Payment"
      maxWidth="4xl"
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
            form="new-booking-form"
            disabled={loading}
            className="px-6 py-2 text-xs font-bold text-white bg-emerald-600 rounded-xl hover:bg-emerald-700 disabled:opacity-50 shadow-md transition-all cursor-pointer"
          >
            {loading ? 'Creating Booking...' : 'Confirm & Save Booking'}
          </button>
        </>
      }
    >
      <form id="new-booking-form" onSubmit={handleSubmit} className="space-y-6 text-xs">
        {/* 1. Service Type Selector */}
        <div>
          <label className="block font-bold text-slate-700 uppercase tracking-wider mb-2">
            1. Select Travel Service Category *
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
            {serviceIcons.map((s) => {
              const Icon = s.icon;
              const isSelected = serviceType === s.type;
              return (
                <button
                  key={s.type}
                  type="button"
                  onClick={() => setServiceType(s.type as ServiceType)}
                  className={`p-3 rounded-xl border flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-md scale-102'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <Icon className={`w-5 h-5 mb-1 ${isSelected ? 'text-white' : 'text-emerald-700'}`} />
                  <span className="font-bold text-[11px] truncate w-full">{s.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Customer & Basic Itinerary Details */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
          <h4 className="font-bold text-slate-900 uppercase tracking-wider">
            2. Customer & Travel Dates
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-1">
              <label className="block font-semibold text-slate-700 mb-1">Lead Customer *</label>
              <select
                required
                value={selectedCustomerId}
                onChange={(e) => handleCustomerChange(e.target.value)}
                className="w-full p-2 border border-slate-300 rounded-xl bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.fullName} ({c.city}) - {c.cnic}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Departure / Travel Date *</label>
              <input
                type="date"
                required
                value={travelDate}
                onChange={(e) => setTravelDate(e.target.value)}
                className="w-full p-2 border border-slate-300 rounded-xl bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Return Date (Optional)</label>
              <input
                type="date"
                value={returnDate}
                onChange={(e) => setReturnDate(e.target.value)}
                className="w-full p-2 border border-slate-300 rounded-xl bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* 3. Service Specific Dynamic Inputs */}
        <div className="border border-emerald-200 bg-emerald-50/30 rounded-2xl p-4 space-y-4">
          <div className="flex items-center gap-2 text-emerald-900 font-bold uppercase tracking-wider">
            <span>3. {serviceType} Specifications</span>
          </div>

          {/* FLIGHT FORM */}
          {serviceType === 'Flight' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="font-semibold block mb-1">Airline</label>
                <select
                  value={flightDetail.airline}
                  onChange={(e) => setFlightDetail({ ...flightDetail, airline: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-xl bg-white"
                >
                  <option value="PIA (Pakistan International Airlines)">PIA (Pakistan International Airlines)</option>
                  <option value="Saudia Airlines (SV)">Saudia Airlines (SV)</option>
                  <option value="Emirates (EK)">Emirates (EK)</option>
                  <option value="Qatar Airways (QR)">Qatar Airways (QR)</option>
                  <option value="Fly Jinnah (9P)">Fly Jinnah (9P)</option>
                  <option value="Airblue (PA)">Airblue (PA)</option>
                  <option value="Serene Air (ER)">Serene Air (ER)</option>
                  <option value="Gulf Air (GF)">Gulf Air (GF)</option>
                  <option value="Flynas (XY)">Flynas (XY)</option>
                </select>
              </div>

              <div>
                <label className="font-semibold block mb-1">GDS / Airline PNR (6 Alpha-Num) *</label>
                <input
                  type="text"
                  required
                  value={flightDetail.pnr}
                  onChange={(e) => setFlightDetail({ ...flightDetail, pnr: e.target.value.toUpperCase() })}
                  placeholder="e.g. PK982A"
                  className="w-full p-2 border border-slate-300 rounded-xl bg-white font-mono uppercase font-bold text-sky-800"
                />
              </div>

              <div>
                <label className="font-semibold block mb-1">Cabin Class</label>
                <select
                  value={flightDetail.cabinClass}
                  onChange={(e) => setFlightDetail({ ...flightDetail, cabinClass: e.target.value as any })}
                  className="w-full p-2 border border-slate-300 rounded-xl bg-white"
                >
                  <option value="Economy">Economy</option>
                  <option value="Premium Economy">Premium Economy</option>
                  <option value="Business">Business Class</option>
                  <option value="First">First Class</option>
                </select>
              </div>

              <div>
                <label className="font-semibold block mb-1">Outbound Flight # & Route</label>
                <input
                  type="text"
                  value={flightDetail.flightNumber}
                  onChange={(e) => setFlightDetail({ ...flightDetail, flightNumber: e.target.value })}
                  placeholder="PK-739 (LHE to JED)"
                  className="w-full p-2 border border-slate-300 rounded-xl bg-white"
                />
              </div>

              <div>
                <label className="font-semibold block mb-1">Return Flight # & Route</label>
                <input
                  type="text"
                  value={flightDetail.returnFlightNumber}
                  onChange={(e) => setFlightDetail({ ...flightDetail, returnFlightNumber: e.target.value })}
                  placeholder="PK-740 (MED to LHE)"
                  className="w-full p-2 border border-slate-300 rounded-xl bg-white"
                />
              </div>

              <div>
                <label className="font-semibold block mb-1">Baggage Allowance</label>
                <input
                  type="text"
                  value={flightDetail.baggageAllowance}
                  onChange={(e) => setFlightDetail({ ...flightDetail, baggageAllowance: e.target.value })}
                  placeholder="30 KG + 7 KG"
                  className="w-full p-2 border border-slate-300 rounded-xl bg-white"
                />
              </div>
            </div>
          )}

          {/* UMRAH FORM */}
          {serviceType === 'Umrah' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="font-semibold block mb-1">Makkah Hotel</label>
                <input
                  type="text"
                  value={umrahDetail.makkahHotel}
                  onChange={(e) => setUmrahDetail({ ...umrahDetail, makkahHotel: e.target.value })}
                  placeholder="Pullman Zamzam / Clock Tower"
                  className="w-full p-2 border border-slate-300 rounded-xl bg-white font-semibold"
                />
              </div>

              <div>
                <label className="font-semibold block mb-1">Makkah Room Type</label>
                <select
                  value={umrahDetail.makkahRoomType}
                  onChange={(e) => setUmrahDetail({ ...umrahDetail, makkahRoomType: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-xl bg-white"
                >
                  <option value="Sharing Quad (4 Beds)">Sharing Quad (4 Beds)</option>
                  <option value="Triple (3 Beds)">Triple (3 Beds)</option>
                  <option value="Double (2 Beds)">Double (2 Beds)</option>
                  <option value="Quint (5 Beds)">Quint (5 Beds)</option>
                </select>
              </div>

              <div>
                <label className="font-semibold block mb-1">Makkah Nights</label>
                <input
                  type="number"
                  value={umrahDetail.makkahNights}
                  onChange={(e) => setUmrahDetail({ ...umrahDetail, makkahNights: Number(e.target.value) })}
                  className="w-full p-2 border border-slate-300 rounded-xl bg-white"
                />
              </div>

              <div>
                <label className="font-semibold block mb-1">Madinah Hotel</label>
                <input
                  type="text"
                  value={umrahDetail.madinahHotel}
                  onChange={(e) => setUmrahDetail({ ...umrahDetail, madinahHotel: e.target.value })}
                  placeholder="Dar Al Taqwa / Pullman Madinah"
                  className="w-full p-2 border border-slate-300 rounded-xl bg-white font-semibold"
                />
              </div>

              <div>
                <label className="font-semibold block mb-1">Madinah Room Type</label>
                <select
                  value={umrahDetail.madinahRoomType}
                  onChange={(e) => setUmrahDetail({ ...umrahDetail, madinahRoomType: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-xl bg-white"
                >
                  <option value="Sharing Quad (4 Beds)">Sharing Quad (4 Beds)</option>
                  <option value="Triple (3 Beds)">Triple (3 Beds)</option>
                  <option value="Double (2 Beds)">Double (2 Beds)</option>
                  <option value="Quint (5 Beds)">Quint (5 Beds)</option>
                </select>
              </div>

              <div>
                <label className="font-semibold block mb-1">Madinah Nights</label>
                <input
                  type="number"
                  value={umrahDetail.madinahNights}
                  onChange={(e) => setUmrahDetail({ ...umrahDetail, madinahNights: Number(e.target.value) })}
                  className="w-full p-2 border border-slate-300 rounded-xl bg-white"
                />
              </div>
            </div>
          )}

          {/* HAJJ FORM */}
          {serviceType === 'Hajj' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="font-semibold block mb-1">Hajj Scheme / Category</label>
                <input
                  type="text"
                  value={hajjDetail.hajjScheme}
                  onChange={(e) => setHajjDetail({ ...hajjDetail, hajjScheme: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-xl bg-white"
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">Maktab Number (Mina)</label>
                <input
                  type="text"
                  value={hajjDetail.maktabNumber}
                  onChange={(e) => setHajjDetail({ ...hajjDetail, maktabNumber: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-xl bg-white"
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">Aziziya Accommodation</label>
                <input
                  type="text"
                  value={hajjDetail.aziziyaBuilding}
                  onChange={(e) => setHajjDetail({ ...hajjDetail, aziziyaBuilding: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-xl bg-white"
                />
              </div>
            </div>
          )}

          {/* HOTEL FORM */}
          {serviceType === 'Hotel' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="font-semibold block mb-1">City</label>
                <input
                  type="text"
                  value={hotelDetail.city}
                  onChange={(e) => setHotelDetail({ ...hotelDetail, city: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-xl bg-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="font-semibold block mb-1">Hotel Name</label>
                <input
                  type="text"
                  value={hotelDetail.hotelName}
                  onChange={(e) => setHotelDetail({ ...hotelDetail, hotelName: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-xl bg-white"
                />
              </div>
            </div>
          )}

          {/* VISA FORM */}
          {serviceType === 'Visa' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="font-semibold block mb-1">Country</label>
                <select
                  value={visaDetail.country}
                  onChange={(e) => setVisaDetail({ ...visaDetail, country: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-xl bg-white"
                >
                  <option value="Saudi Arabia">Saudi Arabia (Umrah / Tourist eVisa)</option>
                  <option value="United Arab Emirates (UAE)">United Arab Emirates (Dubai 30/60 Days)</option>
                  <option value="United Kingdom (UK)">United Kingdom (Standard Visitor)</option>
                  <option value="United States (USA)">United States (B1/B2)</option>
                  <option value="Turkey">Turkey (eVisa / Sticker)</option>
                  <option value="Malaysia">Malaysia (eNTRI / e-Visa)</option>
                  <option value="Thailand">Thailand (Tourist Visa)</option>
                  <option value="Schengen Countries">Schengen Europe</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="font-semibold block mb-1">Visa Category / Type</label>
                <input
                  type="text"
                  value={visaDetail.visaType}
                  onChange={(e) => setVisaDetail({ ...visaDetail, visaType: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-xl bg-white"
                />
              </div>
            </div>
          )}

          {/* TRANSPORT FORM */}
          {serviceType === 'Transport' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-semibold block mb-1">Vehicle Type</label>
                <input
                  type="text"
                  value={transportDetail.vehicleType}
                  onChange={(e) => setTransportDetail({ ...transportDetail, vehicleType: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-xl bg-white"
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">Transfer Route</label>
                <input
                  type="text"
                  value={transportDetail.route}
                  onChange={(e) => setTransportDetail({ ...transportDetail, route: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-xl bg-white"
                />
              </div>
            </div>
          )}
        </div>

        {/* 4. Passengers Manager */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-slate-900 uppercase tracking-wider">
              4. Passengers & Travelers ({passengers.length})
            </h4>
            <button
              type="button"
              onClick={handleAddPassenger}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 font-bold border border-emerald-200 hover:bg-emerald-100 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Passenger
            </button>
          </div>

          <div className="space-y-2">
            {passengers.map((p, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 sm:grid-cols-6 gap-2 p-3 bg-white border border-slate-200 rounded-xl items-center"
              >
                <div>
                  <label className="font-semibold text-slate-500 block mb-0.5">Title</label>
                  <select
                    value={p.title}
                    onChange={(e) => handlePassengerChange(idx, 'title', e.target.value as any)}
                    className="w-full p-1.5 border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="Mr">Mr</option>
                    <option value="Mrs">Mrs</option>
                    <option value="Ms">Ms</option>
                    <option value="Master">Master (Child)</option>
                    <option value="Haji">Haji</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="font-semibold text-slate-500 block mb-0.5">Passenger Full Name *</label>
                  <input
                    type="text"
                    required
                    value={p.fullName}
                    onChange={(e) => handlePassengerChange(idx, 'fullName', e.target.value)}
                    placeholder="e.g. Tariq Mehmood"
                    className="w-full p-1.5 border border-slate-300 rounded-lg bg-white font-semibold"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-500 block mb-0.5">Type</label>
                  <select
                    value={p.passengerType}
                    onChange={(e) => handlePassengerChange(idx, 'passengerType', e.target.value as any)}
                    className="w-full p-1.5 border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="Adult">Adult</option>
                    <option value="Child">Child (2-11 Y)</option>
                    <option value="Infant">Infant (&lt;2 Y)</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-500 block mb-0.5">Passport #</label>
                  <input
                    type="text"
                    value={p.passportNumber || ''}
                    onChange={(e) => handlePassengerChange(idx, 'passportNumber', e.target.value.toUpperCase())}
                    placeholder="AB1234567"
                    className="w-full p-1.5 border border-slate-300 rounded-lg bg-white uppercase"
                  />
                </div>

                <div className="flex items-center justify-between gap-1 pt-4 sm:pt-0">
                  <div className="flex-1">
                    <input
                      type="text"
                      value={p.cnic || ''}
                      onChange={(e) => handlePassengerChange(idx, 'cnic', e.target.value)}
                      placeholder="CNIC"
                      className="w-full p-1.5 border border-slate-300 rounded-lg bg-white"
                    />
                  </div>
                  {passengers.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemovePassenger(idx)}
                      className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                      title="Remove Passenger"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 5. Financials & Payment Receipt */}
        <div className="bg-slate-900 text-white rounded-2xl p-5 space-y-4">
          <h4 className="font-bold text-white uppercase tracking-wider text-xs">
            5. Pricing, Supplier & Payment Received
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="font-semibold text-slate-300 block mb-1">Agency Net Cost (PKR)</label>
              <input
                type="number"
                value={netCost}
                onChange={(e) => setNetCost(Number(e.target.value))}
                placeholder="210000"
                className="w-full p-2 border border-slate-700 bg-slate-800 rounded-xl text-white font-bold"
              />
            </div>

            <div>
              <label className="font-semibold text-emerald-400 block mb-1">Selling Price (PKR) *</label>
              <input
                type="number"
                required
                value={sellingPrice}
                onChange={(e) => setSellingPrice(Number(e.target.value))}
                placeholder="250000"
                className="w-full p-2 border border-emerald-500 bg-slate-800 rounded-xl text-emerald-400 font-extrabold text-sm"
              />
            </div>

            <div>
              <label className="font-semibold text-sky-400 block mb-1">Advance Received (PKR)</label>
              <input
                type="number"
                value={initialPayment}
                onChange={(e) => setInitialPayment(Number(e.target.value))}
                placeholder="100000"
                className="w-full p-2 border border-sky-500 bg-slate-800 rounded-xl text-sky-400 font-extrabold text-sm"
              />
            </div>

            <div className="flex flex-col justify-end">
              <span className="text-[11px] text-slate-400 block mb-1">Remaining Balance:</span>
              <div className="text-base font-extrabold text-rose-400 bg-slate-800/80 p-2 rounded-xl border border-slate-700">
                {formatPKR(Math.max(0, sellingPrice - initialPayment))}
              </div>
            </div>
          </div>

          {/* Payment Account selection if initial payment > 0 */}
          {initialPayment > 0 && (
            <div className="pt-3 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="font-semibold text-slate-300 block mb-1">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as any)}
                  className="w-full p-2 border border-slate-700 bg-slate-800 rounded-xl text-white"
                >
                  <option value="Bank Transfer">Bank Transfer (IBFT)</option>
                  <option value="Cash">Counter Cash</option>
                  <option value="Easypaisa">Easypaisa</option>
                  <option value="JazzCash">JazzCash</option>
                  <option value="Cheque">Cheque</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-300 block mb-1">Company Receiving Bank</label>
                <select
                  value={selectedCompanyBankId}
                  onChange={(e) => setSelectedCompanyBankId(e.target.value)}
                  className="w-full p-2 border border-slate-700 bg-slate-800 rounded-xl text-white"
                >
                  {bankAccounts.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.bankName} ({b.accountNumber})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-300 block mb-1">Transaction Ref / TRX ID</label>
                <input
                  type="text"
                  value={trxRef}
                  onChange={(e) => setTrxRef(e.target.value)}
                  placeholder="e.g. IBFT-9842019"
                  className="w-full p-2 border border-slate-700 bg-slate-800 rounded-xl text-white font-mono"
                />
              </div>
            </div>
          )}
        </div>
      </form>
    </Modal>
  );
};
