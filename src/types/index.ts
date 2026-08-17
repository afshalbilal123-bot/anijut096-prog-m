export type UserRole = 'Super Admin' | 'Admin' | 'Manager' | 'Travel Agent' | 'Accounts' | 'Staff' | 'Customer';

export interface UserPermission {
  module: string;
  canView: boolean;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatar?: string;
  isActive: boolean;
  department?: string;
  branch?: string;
  designation?: string;
  bio?: string;
  lastLogin?: string;
  createdAt: string;
  permissions?: UserPermission[];
}

export interface CustomerBankAccount {
  id: string;
  customerId: string;
  bankName: string;
  accountTitle: string;
  accountNumber: string;
  iban?: string;
  accountType?: 'Current' | 'Savings' | 'Business' | 'Other';
  branch?: string;
  notes?: string;
  createdAt: string;
}

export interface CustomerDocument {
  id: string;
  customerId: string;
  title: string;
  documentType: 'Passport' | 'CNIC Front' | 'CNIC Back' | 'Visa' | 'Ticket' | 'Hotel Voucher' | 'Vaccination' | 'Other';
  fileUrl: string;
  fileName: string;
  fileSize?: string;
  uploadDate: string;
}

export interface Customer {
  id: string;
  customerCode: string; // e.g. CUST-1001
  fullName: string;
  fatherOrHusbandName?: string;
  gender: 'Male' | 'Female' | 'Other';
  dateOfBirth?: string;
  cnic: string; // e.g. 35201-1234567-1
  passportNumber?: string;
  passportIssueDate?: string;
  passportExpiryDate?: string;
  phone: string; // e.g. 0300-1234567
  whatsapp: string;
  email?: string;
  address?: string;
  city: string;
  country: string;
  profileImage?: string;
  notes?: string;
  password?: string;
  portalPin?: string;
  portalAccessEnabled?: boolean;
  lastPortalLogin?: string;
  bankAccounts?: CustomerBankAccount[];
  documents?: CustomerDocument[];
  totalBookings?: number;
  totalSpent?: number;
  outstandingBalance?: number;
  createdAt: string;
}

export type BookingServiceType = 'Flight' | 'Umrah' | 'Hajj' | 'Hotel' | 'Visa' | 'Transport' | 'Tour Package' | 'Other';
export type BookingStatus = 'Inquiry' | 'Reserved' | 'Confirmed' | 'Ticketed' | 'Cancelled' | 'Completed';

export interface Passenger {
  id: string;
  title: 'Mr' | 'Mrs' | 'Ms' | 'Master' | 'Infant';
  fullName: string;
  gender: 'Male' | 'Female';
  passengerType: 'Adult' | 'Child' | 'Infant';
  dateOfBirth?: string;
  passportNumber?: string;
  passportExpiry?: string;
  cnic?: string;
  ticketNumber?: string;
  seatNumber?: string;
  mealPreference?: string;
}

export interface FlightBookingDetail {
  airline: string;
  flightNumber: string;
  pnr: string;
  ticketNumber?: string;
  departureAirport: string;
  arrivalAirport: string;
  departureDateTime: string;
  arrivalDateTime: string;
  returnFlightNumber?: string;
  returnDepartureAirport?: string;
  returnArrivalAirport?: string;
  returnDepartureDateTime?: string;
  returnArrivalDateTime?: string;
  cabinClass: 'Economy' | 'Premium Economy' | 'Business' | 'First Class';
  baggageAllowance: string;
  tripType: 'One Way' | 'Round Trip' | 'Multi City';
}

export interface UmrahBookingDetail {
  packageId?: string;
  packageName?: string;
  groupId?: string;
  groupName?: string;
  groupLeaderName?: string;
  groupLeaderPhone?: string;
  makkahHotel: string;
  makkahNights: number;
  makkahRoomType: 'Sharing (4-5 Beds)' | 'Quad' | 'Triple' | 'Double' | 'Single';
  makkahCheckIn?: string;
  makkahCheckOut?: string;
  madinahHotel: string;
  madinahNights: number;
  madinahRoomType: 'Sharing (4-5 Beds)' | 'Quad' | 'Triple' | 'Double' | 'Single';
  madinahCheckIn?: string;
  madinahCheckOut?: string;
  transportType: 'Private Car' | 'GMC' | 'HiAce' | 'Coaster' | 'Sharing Bus' | 'High Speed Train';
  transportRoute: string; // e.g. Jeddah - Makkah - Madinah - Jeddah/Madinah Airport
  ziyaratIncluded: boolean;
  visaStatus: 'Not Applied' | 'Submitted' | 'Issued' | 'Rejected';
  visaNumber?: string;
}

export interface HajjBookingDetail {
  packageId?: string;
  packageName?: string;
  groupId?: string;
  groupName?: string;
  groupLeaderName?: string;
  packageCategory: 'Executive / 5-Star' | 'Shifting' | 'Non-Shifting' | 'Economy';
  maktabNumber: string;
  makkahHotel: string;
  madinahHotel: string;
  aziziyaBuilding?: string;
  tentNumberMina?: string;
  transportIncluded: boolean;
  qurbaniIncluded: boolean;
  visaNumber?: string;
}

export interface HotelBookingDetail {
  hotelName: string;
  city: string;
  country: string;
  checkInDate: string;
  checkOutDate: string;
  nights: number;
  roomType: string;
  numberOfRooms: number;
  guestsCount: number;
  mealPlan: 'Room Only (RO)' | 'Bed & Breakfast (BB)' | 'Half Board (HB)' | 'Full Board (FB)' | 'All Inclusive';
  confirmationNumber?: string;
}

export interface VisaBookingDetail {
  country: string;
  visaType: 'Tourist / Visit' | 'Umrah eVisa' | 'Business' | 'Work / Employment' | 'Student' | 'Transit';
  applicationDate: string;
  submissionDate?: string;
  expectedDate?: string;
  issueDate?: string;
  expiryDate?: string;
  visaNumber?: string;
  visaStatus: 'Pending' | 'Submitted' | 'Processing' | 'Approved' | 'Rejected' | 'Completed';
  entryType: 'Single Entry' | 'Multiple Entry';
  durationDays?: number;
}

export interface TransportBookingDetail {
  vehicleType: 'Sedan (Corolla/Yaris)' | 'SUV (Prado/Fortuner)' | 'Luxury SUV (GMC/V8)' | 'HiAce Grand Cabin' | 'Coaster (22-Seater)' | 'Luxury Bus (50-Seater)';
  driverName?: string;
  driverPhone?: string;
  pickupLocation: string;
  dropoffLocation: string;
  pickupDateTime: string;
  returnDateTime?: string;
  routeDetails: string;
  numberOfPassengers: number;
}

export interface TourPackageBookingDetail {
  packageId: string;
  packageName: string;
  packageType: string;
  destination: string;
  duration: string;
  departureDate: string;
  returnDate: string;
  inclusions: string[];
}

export interface Booking {
  id: string;
  bookingNumber: string; // e.g. BK-2026-0042
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerCnic?: string;
  serviceType: BookingServiceType;
  bookingDate: string;
  travelDate: string;
  returnDate?: string;
  passengers: Passenger[];
  supplierName?: string;
  costPrice: number;
  sellingPrice: number;
  paidAmount: number;
  remainingAmount: number;
  status: BookingStatus;
  notes?: string;
  assignedStaff?: string;
  
  // Specific details based on serviceType
  flightDetail?: FlightBookingDetail;
  umrahDetail?: UmrahBookingDetail;
  hajjDetail?: HajjBookingDetail;
  hotelDetail?: HotelBookingDetail;
  visaDetail?: VisaBookingDetail;
  transportDetail?: TransportBookingDetail;
  tourPackageDetail?: TourPackageBookingDetail;
  
  createdAt: string;
  updatedAt: string;
}

export interface PackageImage {
  id: string;
  url: string;
  caption?: string;
  isCover: boolean;
}

export interface TourPackage {
  id: string;
  packageCode: string; // e.g. PKG-UMR-01
  packageName: string;
  packageType: 'Umrah' | 'Hajj' | 'International Tours' | 'Pakistan Tours' | 'Honeymoon' | 'Family Tours' | 'Group Tours' | 'Custom Packages' | 'Other Packages';
  destination: string;
  duration: string; // e.g. "14 Days / 13 Nights"
  departureDate: string;
  returnDate?: string;
  costPrice: number;
  sellingPrice: number;
  availableSeats: number;
  totalSeats: number;
  description: string;
  inclusions: string[];
  exclusions: string[];
  termsAndConditions: string;
  status: 'Active' | 'Upcoming' | 'Completed' | 'Sold Out';
  coverImage: string;
  galleryImages: PackageImage[];
  featured?: boolean;
  createdAt: string;
}

export type PaymentMethod = 'Cash' | 'Bank Transfer' | 'Easypaisa' | 'JazzCash' | 'Online Transfer' | 'Cheque' | 'Other';

export interface Payment {
  id: string;
  paymentNumber: string; // e.g. PAY-2026-0085
  date: string;
  customerId: string;
  customerName: string;
  bookingId: string;
  bookingNumber: string;
  serviceType: BookingServiceType;
  amount: number;
  paymentMethod: PaymentMethod;
  companyBankAccountId?: string;
  companyBankAccountName?: string;
  customerBankAccountId?: string;
  transactionReference?: string; // TRX ID / Cheque #
  easypaisaNumber?: string;
  jazzcashNumber?: string;
  notes?: string;
  receivedBy: string;
  createdAt: string;
}

export interface CompanyBankAccount {
  id: string;
  bankName: string; // e.g. Meezan Bank, HBL, Bank Alfalah
  accountTitle: string; // e.g. Safir Travel & Tours (Pvt) Ltd
  accountNumber: string;
  iban: string;
  branch: string;
  openingBalance: number;
  currentBalance: number;
  isActive: boolean;
  notes?: string;
  createdAt: string;
}

export interface Expense {
  id: string;
  expenseNumber: string; // e.g. EXP-2026-0031
  date: string;
  category: 'Office Rent' | 'Utility Bills' | 'Airline BSP Top-up' | 'Supplier Advance' | 'Visa Processing Fee' | 'Hotel Payment' | 'Transport Cost' | 'Marketing & Ads' | 'Staff Refreshment' | 'Vehicle Fuel' | 'Maintenance' | 'Miscellaneous';
  supplierOrPayee: string;
  amount: number;
  paymentMethod: PaymentMethod;
  companyBankAccountId?: string;
  companyBankAccountName?: string;
  description: string;
  attachmentUrl?: string;
  notes?: string;
  recordedBy: string;
  createdAt: string;
}

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string; // e.g. INV-2026-0055
  date: string;
  dueDate: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerAddress?: string;
  customerCnic?: string;
  customerPassport?: string;
  bookingId: string;
  bookingNumber: string;
  serviceType: BookingServiceType;
  items: InvoiceItem[];
  subtotal: number;
  discount: number;
  tax: number;
  totalAmount: number;
  paidAmount: number;
  remainingAmount: number;
  paymentStatus: 'Unpaid' | 'Partially Paid' | 'Paid';
  paymentMethod?: PaymentMethod;
  notes?: string;
  terms: string;
  createdBy: string;
  createdAt: string;
}

export interface Receipt {
  id: string;
  receiptNumber: string; // e.g. REC-2026-0092
  paymentId: string;
  paymentNumber: string;
  date: string;
  customerId: string;
  customerName: string;
  customerPhone?: string;
  bookingId: string;
  bookingNumber: string;
  serviceType: BookingServiceType;
  amountPaid: number;
  paymentMethod: PaymentMethod;
  companyBankAccountName?: string;
  transactionReference?: string;
  totalBookingAmount: number;
  totalPaidToDate: number;
  remainingBalance: number;
  notes?: string;
  receivedBy: string;
  createdAt: string;
}

export interface Voucher {
  id: string;
  voucherNumber: string; // e.g. VCH-2026-0033
  bookingId: string;
  bookingNumber: string;
  serviceType: BookingServiceType;
  customerId: string;
  customerName: string;
  passengerNames: string[];
  issueDate: string;
  validUntil?: string;
  confirmationDetails: string;
  serviceSummary: string;
  supplierDetails?: string;
  emergencyContact: string;
  termsAndConditions: string;
  status: 'Active' | 'Used' | 'Cancelled';
  createdAt: string;
}

export interface SalarySlip {
  id: string;
  slipNumber: string; // e.g. SLIP-2026-08-01
  staffId: string;
  staffName: string;
  designation: string;
  department: string;
  month: string; // e.g. August
  year: number; // e.g. 2026
  basicSalary: number;
  houseRentAllowance: number;
  medicalAllowance: number;
  transportAllowance: number;
  bonusAllowance: number;
  otherAllowance: number;
  totalAllowances: number;
  incomeTaxDeduction: number;
  absenceDeduction: number;
  loanDeduction: number;
  otherDeduction: number;
  totalDeductions: number;
  netSalary: number;
  paymentMethod: PaymentMethod;
  paymentDate?: string;
  bankAccountId?: string;
  status: 'Draft' | 'Issued' | 'Paid';
  notes?: string;
  generatedBy: string;
  createdAt: string;
}

export interface Staff {
  id: string;
  name: string;
  email: string;
  phone: string;
  cnic: string;
  designation: string;
  department: string;
  joiningDate: string;
  basicSalary: number;
  bankName?: string;
  accountNumber?: string;
  status: 'Active' | 'On Leave' | 'Resigned';
}

export interface Supplier {
  id: string;
  name: string; // e.g. PIA, AirSial, Swissotel Makkah, Saudi Ground Handling
  category: 'Airline' | 'Hotel' | 'Visa Provider' | 'Transport' | 'Tour Operator' | 'Other';
  contactPerson: string;
  phone: string;
  email?: string;
  city: string;
  country: string;
  balancePayable: number;
  isActive: boolean;
}

export interface PaymentRecoveryItem {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerWhatsapp: string;
  bookingId: string;
  bookingNumber: string;
  serviceType: BookingServiceType;
  totalAmount: number;
  paidAmount: number;
  remainingAmount: number;
  pendingAmount?: number;
  dueDate: string;
  followUpStatus: 'Pending' | 'Contacted' | 'Promised' | 'Overdue' | 'Recovered' | 'Disputed';
  status?: string;
  lastContactDate?: string;
  nextFollowUpDate: string;
  assignedStaff: string;
  notes: string;
}

export interface NotificationItem {
  id: string;
  customerId?: string;
  type: 'Payment Due' | 'Passport Expiry' | 'Visa Alert' | 'Upcoming Travel' | 'Follow-up' | 'General';
  title: string;
  message: string;
  date: string;
  isRead: boolean;
  relatedEntityId?: string;
  relatedEntityType?: 'booking' | 'customer' | 'visa' | 'payment';
  priority: 'High' | 'Medium' | 'Low';
}

export interface CustomerPortalData {
  customer: Customer;
  bookings: Booking[];
  flights: Booking[];
  umrahBookings: Booking[];
  hajjBookings: Booking[];
  hotelBookings: Booking[];
  visaBookings: Booking[];
  tourPackageBookings: Booking[];
  availablePackages: TourPackage[];
  payments: Payment[];
  invoices: Invoice[];
  receipts: Receipt[];
  vouchers: Voucher[];
  documents: CustomerDocument[];
  notifications: NotificationItem[];
  stats: {
    totalBookingsCount: number;
    totalSpent: number;
    totalPaid: number;
    outstandingBalance: number;
    activeBookingsCount: number;
    upcomingTripDate?: string;
    upcomingFlightPnr?: string;
    latestVisaStatus?: string;
    latestHotelStatus?: string;
  };
}

export interface StaffTask {
  id: string;
  title: string;
  description?: string;
  assignedTo: string;
  assignedBy: string;
  dueDate: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Pending' | 'In Progress' | 'Completed';
  createdAt: string;
}

export interface PromotionalBanner {
  id: string;
  title: string;
  subtitle?: string;
  imageUrl: string;
  tag?: string;
  linkTab?: string;
  buttonText?: string;
  badge?: string;
  active?: boolean;
}

export interface BrandingSettings {
  // 1. Company Logos
  mainLogo: string;
  loginLogo: string;
  invoiceLogo: string;
  portalLogo: string;
  favicon: string;

  // 2. Dashboard Images
  dashboardBanner: string;
  dashboardHero?: string;
  dashboardBannerTitle?: string;
  dashboardBannerSubtitle?: string;
  dashboardPromos: PromotionalBanner[];

  // 3. Customer Portal Branding
  portalBanner: string;
  portalBannerTitle?: string;
  portalBannerSubtitle?: string;
  portalWelcomeImage: string;
  portalBackgroundImage?: string;
  portalPromos: PromotionalBanner[];

  // Theme & Appearance
  primaryColor?: string;
  accentColor?: string;
  updatedAt?: string;
  updatedBy?: string;
}

export interface CompanySettings {
  companyName: string;
  tagline: string;
  dtsLicenseNumber: string;
  iataNumber?: string;
  ntnNumber: string;
  address: string;
  city: string;
  country: string;
  phone: string;
  mobile: string;
  whatsapp: string;
  email: string;
  website: string;
  logoUrl: string;
  currency: string;
  dateFormat: string;
  invoicePrefix: string;
  receiptPrefix: string;
  bookingPrefix: string;
  voucherPrefix: string;
  invoiceFooterText: string;
  termsAndConditions: string;
  easypaisaNumber: string;
  easypaisaTitle: string;
  jazzcashNumber: string;
  jazzcashTitle: string;
  branding?: BrandingSettings;
}

export type ServiceType = BookingServiceType;
export type ExpenseCategory = 'Office Rent' | 'Utility Bills' | 'Airline BSP Top-up' | 'Supplier Advance' | 'Visa Processing Fee' | 'Hotel Payment' | 'Transport Cost' | 'Marketing & Ads' | 'Staff Refreshment' | 'Vehicle Fuel' | 'Maintenance' | 'Miscellaneous' | string;
export type PayrollItem = SalarySlip | any;
export type Task = StaffTask | any;

export interface DashboardStats {
  totalRevenue: number;
  totalReceived: number;
  totalPendingRecovery: number;
  netProfit: number;
  totalExpenses: number;
  totalBookingsCount: number;
  serviceBreakdown?: Record<string, number>;
}


