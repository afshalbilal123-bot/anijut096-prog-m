import fs from 'fs';
import path from 'path';
import {
  User,
  Customer,
  CustomerBankAccount,
  CustomerDocument,
  Booking,
  TourPackage,
  Payment,
  CompanyBankAccount,
  Expense,
  Invoice,
  Receipt,
  Voucher,
  SalarySlip,
  Staff,
  Supplier,
  PaymentRecoveryItem,
  NotificationItem,
  StaffTask,
  CompanySettings
} from '../src/types/index.ts';

export interface DatabaseSchema {
  users: User[];
  customers: Customer[];
  customerBankAccounts: CustomerBankAccount[];
  customerDocuments: CustomerDocument[];
  bookings: Booking[];
  tourPackages: TourPackage[];
  payments: Payment[];
  companyBankAccounts: CompanyBankAccount[];
  expenses: Expense[];
  invoices: Invoice[];
  receipts: Receipt[];
  vouchers: Voucher[];
  salarySlips: SalarySlip[];
  staff: Staff[];
  suppliers: Supplier[];
  recoveryFollowUps: PaymentRecoveryItem[];
  notifications: NotificationItem[];
  tasks: StaffTask[];
  settings: CompanySettings;
}

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'crm_database.json');
const UPLOADS_DIR = path.join(process.cwd(), 'uploads');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const defaultBranding = {
  mainLogo: '/images/brand/logo.svg',
  loginLogo: '/images/brand/logo.svg',
  invoiceLogo: '/images/brand/logo.svg',
  portalLogo: '/images/brand/logo.svg',
  favicon: '/images/brand/logo.svg',
  dashboardBanner: '/images/packages/umrah-luxury.svg',
  dashboardHero: '/images/packages/skardu-tour.svg',
  dashboardBannerTitle: 'Welcome to Safir Travel & Tours Operations Hub',
  dashboardBannerSubtitle: 'Premier Umrah, Hajj & International Air Ticketing CRM Platform for Pakistan',
  dashboardPromos: [
    {
      id: 'promo-1',
      title: 'Executive Umrah Season 1448',
      subtitle: '5-Star Clock Tower & Oberoi Madinah Packages Open',
      imageUrl: '/images/packages/umrah-luxury.svg',
      tag: 'Limited Slots',
      linkTab: 'umrah',
      buttonText: 'View Umrah Groups',
      badge: '5-Star Luxury',
      active: true
    },
    {
      id: 'promo-2',
      title: 'Baku & Central Asia Holiday Escapes',
      subtitle: 'Visa-on-arrival direct flights from Lahore & Islamabad',
      imageUrl: '/images/packages/baku-tour.svg',
      tag: 'Group Departure',
      linkTab: 'packages',
      buttonText: 'Explore Tours',
      badge: 'Holiday Package',
      active: true
    }
  ],
  portalBanner: '/images/packages/umrah-economy.svg',
  portalBannerTitle: 'Live Travel & Umrah Status Lookup',
  portalBannerSubtitle: 'Track your flight PNR, Saudi hotel confirmations, visa processing stages, and download your travel vouchers.',
  portalWelcomeImage: '/images/packages/hajj-package.svg',
  portalBackgroundImage: '',
  portalPromos: [
    {
      id: 'port-promo-1',
      title: 'Direct Saudi E-Visa & Umrah 2026',
      subtitle: 'Instant group confirmations with 24/7 Ground Assistance in Makkah & Madinah',
      imageUrl: '/images/packages/umrah-luxury.svg',
      tag: 'Featured Umrah',
      badge: 'Spiritual Journey',
      active: true
    },
    {
      id: 'port-promo-2',
      title: 'Northern Pakistan & International Tours',
      subtitle: 'Customized family packages for Skardu, Hunza, Dubai & Baku',
      imageUrl: '/images/packages/skardu-tour.svg',
      tag: 'Special Promo',
      badge: 'Explore Nature',
      active: true
    }
  ],
  primaryColor: '#0d9488',
  accentColor: '#059669',
  updatedAt: new Date().toISOString().split('T')[0],
  updatedBy: 'Super Admin'
};

const initialSettings: CompanySettings = {
  companyName: 'Safir Travel & Tours (Pvt) Ltd',
  tagline: 'Premier Umrah, Hajj & International Travel Management',
  dtsLicenseNumber: 'DTS-LHR-4829/2020',
  iataNumber: '27-3 4829 4',
  ntnNumber: '7482910-8',
  address: 'Suite # 402, 4th Floor, Al-Hafeez Heights, Ghalib Market, Gulberg III',
  city: 'Lahore',
  country: 'Pakistan',
  phone: '+92 42 35789120',
  mobile: '+92 300 8456789',
  whatsapp: '923008456789',
  email: 'info@safirtravels.com.pk',
  website: 'www.safirtravels.com.pk',
  logoUrl: '/images/brand/logo.svg',
  currency: 'PKR',
  dateFormat: 'DD/MM/YYYY',
  invoicePrefix: 'INV-',
  receiptPrefix: 'REC-',
  bookingPrefix: 'BK-',
  voucherPrefix: 'VCH-',
  invoiceFooterText: 'Thank you for choosing Safir Travel & Tours. We wish you a blessed journey & memorable trip!',
  termsAndConditions: '1. All tickets and vouchers are non-transferable.\n2. Umrah & Hajj packages are subject to Ministry of Hajj & Umrah (KSA) rules.\n3. Cancellations within 7 days of departure incur airline/hotel penalties.\n4. Original passport validity must be at least 6 months from travel date.',
  easypaisaNumber: '0300-8456789',
  easypaisaTitle: 'Safir Travel and Tours Pvt Ltd',
  jazzcashNumber: '0301-8456789',
  jazzcashTitle: 'Safir Travel and Tours Pvt Ltd',
  branding: defaultBranding
};

const initialUsers: User[] = [
  {
    id: 'usr-1',
    name: 'Tariq Mahmood',
    email: 'admin@safirtravels.com.pk',
    phone: '0300-8456789',
    role: 'Super Admin',
    avatar: '/images/avatars/avatar-1.svg',
    isActive: true,
    department: 'Management',
    lastLogin: '2026-08-16 19:30',
    createdAt: '2025-01-01'
  },
  {
    id: 'usr-2',
    name: 'Muhammad Usman',
    email: 'usman@safirtravels.com.pk',
    phone: '0321-4567890',
    role: 'Admin',
    avatar: '/images/avatars/avatar-2.svg',
    isActive: true,
    department: 'Operations',
    lastLogin: '2026-08-16 18:45',
    createdAt: '2025-01-15'
  },
  {
    id: 'usr-3',
    name: 'Asad Ali',
    email: 'accounts@safirtravels.com.pk',
    phone: '0333-4567891',
    role: 'Accounts',
    avatar: '/images/avatars/avatar-3.svg',
    isActive: true,
    department: 'Finance',
    lastLogin: '2026-08-16 17:15',
    createdAt: '2025-02-01'
  },
  {
    id: 'usr-4',
    name: 'Fatima Zahra',
    email: 'fatima@safirtravels.com.pk',
    phone: '0302-4567892',
    role: 'Travel Agent',
    avatar: '/images/avatars/avatar-4.svg',
    isActive: true,
    department: 'Ticketing & Umrah',
    lastLogin: '2026-08-16 20:00',
    createdAt: '2025-02-10'
  },
  {
    id: 'usr-5',
    name: 'Bilal Ahmed',
    email: 'bilal@safirtravels.com.pk',
    phone: '0345-4567893',
    role: 'Staff',
    avatar: '/images/avatars/avatar-5.svg',
    isActive: true,
    department: 'Customer Support',
    lastLogin: '2026-08-15 14:20',
    createdAt: '2025-03-01'
  }
];

const initialStaff: Staff[] = [
  {
    id: 'stf-1',
    name: 'Tariq Mahmood',
    email: 'admin@safirtravels.com.pk',
    phone: '0300-8456789',
    cnic: '35201-1234567-1',
    designation: 'Managing Director',
    department: 'Management',
    joiningDate: '2020-01-01',
    basicSalary: 250000,
    bankName: 'Meezan Bank',
    accountNumber: '02010103948291',
    status: 'Active'
  },
  {
    id: 'stf-2',
    name: 'Muhammad Usman',
    email: 'usman@safirtravels.com.pk',
    phone: '0321-4567890',
    cnic: '35202-7654321-3',
    designation: 'Operations Manager',
    department: 'Operations',
    joiningDate: '2021-06-15',
    basicSalary: 140000,
    bankName: 'HBL',
    accountNumber: '01427901849203',
    status: 'Active'
  },
  {
    id: 'stf-3',
    name: 'Asad Ali',
    email: 'accounts@safirtravels.com.pk',
    phone: '0333-4567891',
    cnic: '35201-9876543-5',
    designation: 'Head of Accounts',
    department: 'Finance',
    joiningDate: '2022-03-01',
    basicSalary: 110000,
    bankName: 'Bank Alfalah',
    accountNumber: '55019284729103',
    status: 'Active'
  },
  {
    id: 'stf-4',
    name: 'Fatima Zahra',
    email: 'fatima@safirtravels.com.pk',
    phone: '0302-4567892',
    cnic: '35202-3456789-2',
    designation: 'Senior Travel Consultant',
    department: 'Ticketing & Umrah',
    joiningDate: '2023-01-10',
    basicSalary: 85000,
    bankName: 'Meezan Bank',
    accountNumber: '02150918237461',
    status: 'Active'
  },
  {
    id: 'stf-5',
    name: 'Bilal Ahmed',
    email: 'bilal@safirtravels.com.pk',
    phone: '0345-4567893',
    cnic: '35201-6543210-9',
    designation: 'Customer Service Officer',
    department: 'Customer Support',
    joiningDate: '2024-02-01',
    basicSalary: 55000,
    bankName: 'Allied Bank',
    accountNumber: '00100482910281',
    status: 'Active'
  }
];

const initialCompanyBankAccounts: CompanyBankAccount[] = [
  {
    id: 'cba-1',
    bankName: 'Meezan Bank Limited',
    accountTitle: 'Safir Travel & Tours (Pvt) Ltd',
    accountNumber: '02010103948291',
    iban: 'PK65MEZN0002010103948291',
    branch: 'Gulberg III Main Boulevard Branch, Lahore',
    openingBalance: 3500000,
    currentBalance: 5120000,
    isActive: true,
    notes: 'Primary business account for Umrah & Hajj bookings and airline payments.',
    createdAt: '2025-01-01'
  },
  {
    id: 'cba-2',
    bankName: 'Habib Bank Limited (HBL)',
    accountTitle: 'Safir Travel & Tours (Pvt) Ltd',
    accountNumber: '01427901849203',
    iban: 'PK36HABB0001427901849203',
    branch: 'Mall Road Branch, Lahore',
    openingBalance: 1800000,
    currentBalance: 2740000,
    isActive: true,
    notes: 'Secondary account for corporate ticketings and international remittances.',
    createdAt: '2025-01-01'
  },
  {
    id: 'cba-3',
    bankName: 'Bank Alfalah Islamic',
    accountTitle: 'Safir Travel & Tours',
    accountNumber: '55019284729103',
    iban: 'PK42ALFH0055019284729103',
    branch: 'DHA Phase 5 Branch, Lahore',
    openingBalance: 1200000,
    currentBalance: 1890000,
    isActive: true,
    notes: 'Retail customer collections & vendor settlement.',
    createdAt: '2025-02-01'
  }
];

const initialSuppliers: Supplier[] = [
  {
    id: 'sup-1',
    name: 'Pakistan International Airlines (PIA)',
    category: 'Airline',
    contactPerson: 'Khurram Shehzad (BSP Desk)',
    phone: '042-111-786-786',
    email: 'bsp.lahore@piac.aero',
    city: 'Lahore',
    country: 'Pakistan',
    balancePayable: 450000,
    isActive: true
  },
  {
    id: 'sup-2',
    name: 'Saudia / Saudi Arabian Airlines',
    category: 'Airline',
    contactPerson: 'Mansoor Al-Otaibi',
    phone: '021-35678901',
    email: 'khi.agency@saudia.com',
    city: 'Karachi',
    country: 'Pakistan',
    balancePayable: 620000,
    isActive: true
  },
  {
    id: 'sup-3',
    name: 'Swissotel Al Maqam Makkah',
    category: 'Hotel',
    contactPerson: 'Sheikh Tariq Al-Ghamdi',
    phone: '+966 12 571 7333',
    email: 'reservations.makkah@swissotel.com',
    city: 'Makkah',
    country: 'Saudi Arabia',
    balancePayable: 1150000,
    isActive: true
  },
  {
    id: 'sup-4',
    name: 'Anwar Al Madinah Mövenpick Hotel',
    category: 'Hotel',
    contactPerson: 'Ibrahim Khalil',
    phone: '+966 14 818 1000',
    email: 'hotel.anwar.madinah@movenpick.com',
    city: 'Madinah',
    country: 'Saudi Arabia',
    balancePayable: 880000,
    isActive: true
  },
  {
    id: 'sup-5',
    name: 'Al-Bait Saudi Ground Transport Co.',
    category: 'Transport',
    contactPerson: 'Abu Fahad',
    phone: '+966 50 123 4567',
    email: 'dispatch@albait-transport.sa',
    city: 'Jeddah',
    country: 'Saudi Arabia',
    balancePayable: 210000,
    isActive: true
  },
  {
    id: 'sup-6',
    name: 'Dubai Royal Star Tourism LLC',
    category: 'Tour Operator',
    contactPerson: 'Ramesh Patel',
    phone: '+971 4 234 5678',
    email: 'b2b@royalstartours.ae',
    city: 'Dubai',
    country: 'United Arab Emirates',
    balancePayable: 340000,
    isActive: true
  }
];

const initialCustomers: Customer[] = [
  {
    id: 'cust-1',
    customerCode: 'CUST-1001',
    fullName: 'Haji Abdul Rashid',
    fatherOrHusbandName: 'Muhammad Din',
    gender: 'Male',
    dateOfBirth: '1968-04-12',
    cnic: '35201-8472910-1',
    passportNumber: 'PK7482910',
    passportIssueDate: '2022-03-10',
    passportExpiryDate: '2032-03-09',
    phone: '0300-8421901',
    whatsapp: '923008421901',
    email: 'abdul.rashid@gmail.com',
    address: 'House 42, Block B, Faisal Town',
    city: 'Lahore',
    country: 'Pakistan',
    profileImage: '/images/avatars/avatar-1.svg',
    notes: 'VIP customer, frequent Umrah pilgrim with family.',
    password: 'customer123',
    portalPin: '1234',
    portalAccessEnabled: true,
    lastPortalLogin: '2026-08-16 14:30',
    totalBookings: 3,
    totalSpent: 1250000,
    outstandingBalance: 150000,
    createdAt: '2025-01-10'
  },
  {
    id: 'cust-2',
    customerCode: 'CUST-1002',
    fullName: 'Muhammad Kashif',
    fatherOrHusbandName: 'Abdul Ghafoor',
    gender: 'Male',
    dateOfBirth: '1985-09-24',
    cnic: '42101-9283741-3',
    passportNumber: 'PK9284711',
    passportIssueDate: '2021-07-15',
    passportExpiryDate: '2031-07-14',
    phone: '0321-9876543',
    whatsapp: '923219876543',
    email: 'kashif.corporate@gmail.com',
    address: 'Flat 304, Clifton Block 4',
    city: 'Karachi',
    country: 'Pakistan',
    profileImage: '/images/avatars/avatar-2.svg',
    notes: 'Corporate client traveling frequently to Dubai & Doha.',
    password: 'customer123',
    portalPin: '1234',
    portalAccessEnabled: true,
    lastPortalLogin: '2026-08-15 10:15',
    totalBookings: 4,
    totalSpent: 480000,
    outstandingBalance: 0,
    createdAt: '2025-02-14'
  },
  {
    id: 'cust-3',
    customerCode: 'CUST-1003',
    fullName: 'Dr. Zainab Malik',
    fatherOrHusbandName: 'Taimur Malik',
    gender: 'Female',
    dateOfBirth: '1990-11-05',
    cnic: '61101-3847291-8',
    passportNumber: 'PK3829104',
    passportIssueDate: '2023-01-20',
    passportExpiryDate: '2033-01-19',
    phone: '0333-5129844',
    whatsapp: '923335129844',
    email: 'dr.zainab.malik@outlook.com',
    address: 'Street 15, Sector F-7/2',
    city: 'Islamabad',
    country: 'Pakistan',
    profileImage: '/images/avatars/avatar-4.svg',
    notes: 'Holiday traveler for international tours.',
    password: 'customer123',
    portalPin: '1234',
    portalAccessEnabled: true,
    lastPortalLogin: '2026-08-14 18:45',
    totalBookings: 2,
    totalSpent: 720000,
    outstandingBalance: 80000,
    createdAt: '2025-03-05'
  },
  {
    id: 'cust-4',
    customerCode: 'CUST-1004',
    fullName: 'Chaudhary Nisar Ahmed',
    fatherOrHusbandName: 'Chaudhary Rehmat Ali',
    gender: 'Male',
    dateOfBirth: '1962-02-18',
    cnic: '34101-2948192-5',
    passportNumber: 'PK1948291',
    passportIssueDate: '2024-05-10',
    passportExpiryDate: '2034-05-09',
    phone: '0302-7788990',
    whatsapp: '923027788990',
    email: 'nisar.chaudhary@yahoo.com',
    address: 'G.T. Road, Model Town',
    city: 'Gujranwala',
    country: 'Pakistan',
    profileImage: '/images/avatars/avatar-3.svg',
    notes: 'Hajj 2026 applicant with spouse.',
    password: 'customer123',
    portalPin: '1234',
    portalAccessEnabled: true,
    lastPortalLogin: '2026-08-12 11:20',
    totalBookings: 1,
    totalSpent: 3200000,
    outstandingBalance: 600000,
    createdAt: '2025-04-12'
  },
  {
    id: 'cust-5',
    customerCode: 'CUST-1005',
    fullName: 'Syed Ali Raza',
    fatherOrHusbandName: 'Syed Baqir Hussain',
    gender: 'Male',
    dateOfBirth: '1993-08-30',
    cnic: '17301-4829104-9',
    passportNumber: 'PK8472918',
    passportIssueDate: '2020-09-12',
    passportExpiryDate: '2030-09-11',
    phone: '0345-9012345',
    whatsapp: '923459012345',
    email: 'ali.raza.syed@gmail.com',
    address: 'University Road, Hayatabad Phase 3',
    city: 'Peshawar',
    country: 'Pakistan',
    notes: 'Saudi tourist and work visit visa applicant.',
    password: 'customer123',
    portalPin: '1234',
    portalAccessEnabled: true,
    lastPortalLogin: '2026-08-15 16:10',
    totalBookings: 2,
    totalSpent: 210000,
    outstandingBalance: 35000,
    createdAt: '2025-05-20'
  },
  {
    id: 'cust-6',
    customerCode: 'CUST-1006',
    fullName: 'Farhan Siddiqui',
    fatherOrHusbandName: 'Rashid Siddiqui',
    gender: 'Male',
    dateOfBirth: '1988-06-14',
    cnic: '35202-5819284-7',
    passportNumber: 'PK5829103',
    passportIssueDate: '2023-04-01',
    passportExpiryDate: '2033-03-31',
    phone: '0301-4455667',
    whatsapp: '923014455667',
    email: 'farhan.siddiqui@gmail.com',
    address: 'House 88, Sector Y, DHA Phase 3',
    city: 'Lahore',
    country: 'Pakistan',
    notes: 'Domestic tour enthusiast (Skardu, Hunza).',
    password: 'customer123',
    portalPin: '1234',
    portalAccessEnabled: true,
    lastPortalLogin: '2026-08-10 09:00',
    totalBookings: 1,
    totalSpent: 280000,
    outstandingBalance: 0,
    createdAt: '2025-06-10'
  }
];

const initialCustomerBankAccounts: CustomerBankAccount[] = [
  {
    id: 'cba-cust-1',
    customerId: 'cust-1',
    bankName: 'Meezan Bank',
    accountTitle: 'Haji Abdul Rashid',
    accountNumber: '02140104829182',
    iban: 'PK44MEZN0002140104829182',
    accountType: 'Current',
    branch: 'Faisal Town Branch Lahore',
    notes: 'Primary bank account for business transactions',
    createdAt: '2025-01-10'
  },
  {
    id: 'cba-cust-2',
    customerId: 'cust-1',
    bankName: 'Faysal Bank Islamic',
    accountTitle: 'Abdul Rashid & Sons',
    accountNumber: '3001849201948',
    iban: 'PK82FAYS003001849201948',
    accountType: 'Business',
    branch: 'Gulberg Branch Lahore',
    notes: 'Company account for corporate tours',
    createdAt: '2025-02-05'
  },
  {
    id: 'cba-cust-3',
    customerId: 'cust-2',
    bankName: 'Standard Chartered Pakistan',
    accountTitle: 'Muhammad Kashif',
    accountNumber: '0104829104801',
    iban: 'PK19SCBL000104829104801',
    accountType: 'Savings',
    branch: 'Clifton Branch Karachi',
    createdAt: '2025-02-14'
  },
  {
    id: 'cba-cust-4',
    customerId: 'cust-3',
    bankName: 'Habib Bank Limited (HBL)',
    accountTitle: 'Dr. Zainab Malik',
    accountNumber: '00427991048291',
    iban: 'PK55HABB0000427991048291',
    accountType: 'Current',
    branch: 'F-7 Markaz Branch Islamabad',
    createdAt: '2025-03-05'
  },
  {
    id: 'cba-cust-5',
    customerId: 'cust-4',
    bankName: 'MCB Bank Limited',
    accountTitle: 'Chaudhary Nisar Ahmed',
    accountNumber: '04928104829104',
    iban: 'PK31MUCB0004928104829104',
    accountType: 'Current',
    branch: 'G.T. Road Branch Gujranwala',
    createdAt: '2025-04-12'
  }
];

const initialCustomerDocuments: CustomerDocument[] = [
  {
    id: 'cdoc-1',
    customerId: 'cust-1',
    title: 'Haji Abdul Rashid - Passport Scan',
    documentType: 'Passport',
    fileUrl: '/images/documents/passport-sample.svg',
    fileName: 'Passport_AbdulRashid_PK7482910.pdf',
    fileSize: '1.8 MB',
    uploadDate: '2025-01-10'
  },
  {
    id: 'cdoc-2',
    customerId: 'cust-1',
    title: 'CNIC Smart Card Copy',
    documentType: 'CNIC Front',
    fileUrl: '/images/documents/cnic-sample.svg',
    fileName: 'CNIC_AbdulRashid.jpg',
    fileSize: '850 KB',
    uploadDate: '2025-01-10'
  },
  {
    id: 'cdoc-3',
    customerId: 'cust-3',
    title: 'Dr. Zainab Malik - Passport Scan',
    documentType: 'Passport',
    fileUrl: '/images/documents/passport-sample.svg',
    fileName: 'Passport_ZainabMalik.pdf',
    fileSize: '2.1 MB',
    uploadDate: '2025-03-05'
  },
  {
    id: 'cdoc-4',
    customerId: 'cust-2',
    title: 'Muhammad Kashif - Passport Scan',
    documentType: 'Passport',
    fileUrl: '/images/documents/passport-sample.svg',
    fileName: 'Passport_Kashif_PK9284711.pdf',
    fileSize: '1.9 MB',
    uploadDate: '2025-02-14'
  },
  {
    id: 'cdoc-5',
    customerId: 'cust-4',
    title: 'Chaudhary Nisar - CNIC Front & Back',
    documentType: 'CNIC Front',
    fileUrl: '/images/documents/cnic-sample.svg',
    fileName: 'CNIC_NisarAhmed.jpg',
    fileSize: '920 KB',
    uploadDate: '2025-04-12'
  },
  {
    id: 'cdoc-6',
    customerId: 'cust-5',
    title: 'Syed Ali Raza - E-Visa Document',
    documentType: 'Visa',
    fileUrl: '/images/documents/visa-sample.svg',
    fileName: 'Saudi_eVisa_AliRaza.pdf',
    fileSize: '640 KB',
    uploadDate: '2025-05-20'
  }
];

const initialTourPackages: TourPackage[] = [
  {
    id: 'pkg-1',
    packageCode: 'PKG-UMR-VIP-01',
    packageName: '14 Days Executive VIP Umrah Package',
    packageType: 'Umrah',
    destination: 'Makkah & Madinah, Saudi Arabia',
    duration: '14 Days / 13 Nights',
    departureDate: '2026-09-15',
    returnDate: '2026-09-29',
    costPrice: 380000,
    sellingPrice: 465000,
    availableSeats: 18,
    totalSeats: 35,
    description: 'Ultra-luxurious 5-star Umrah package with Swissotel Makkah (Clock Tower) and Anwar Al Madinah Mövenpick, VIP GMC Yukon private transport, full Ziyarat with certified Urdu/English speaking guide.',
    inclusions: [
      'Return Flights on Saudia / PIA (Lahore/Karachi/Islamabad)',
      'Umrah Visa with Comprehensive Health Insurance',
      '7 Nights in Swissotel Al Maqam Makkah (0 Meter to Haram)',
      '6 Nights in Anwar Al Madinah Mövenpick (Front Row Haram)',
      'Daily Buffet Breakfast in 5-Star Hotels',
      'VIP Luxury Private Transport (Jeddah-Makkah-Madinah-Airport)',
      'Complete Historical Ziyarat in Makkah & Madinah',
      '5 Litres Zamzam Water Canister per Pilgrim',
      'Dedicated 24/7 Safir Ground Coordinator'
    ],
    exclusions: [
      'Lunch & Dinner expenses (available on request)',
      'Room service and personal laundry',
      'Excess luggage charges'
    ],
    termsAndConditions: 'Package price per person on Quad sharing basis. Triple & Double sharing available at surcharge. 50% advance required upon confirmation.',
    status: 'Active',
    coverImage: '/images/packages/umrah-luxury.svg',
    galleryImages: [
      {
        id: 'img-1',
        url: '/images/packages/umrah-luxury.svg',
        caption: 'Holy Kaaba & Masjid Al-Haram View',
        isCover: true
      },
      {
        id: 'img-2',
        url: '/images/packages/umrah-economy.svg',
        caption: 'Masjid An-Nabawi Green Dome',
        isCover: false
      }
    ],
    featured: true,
    createdAt: '2025-01-15'
  },
  {
    id: 'pkg-2',
    packageCode: 'PKG-UMR-ECO-02',
    packageName: '21 Days Economy Umrah Group Package',
    packageType: 'Umrah',
    destination: 'Makkah & Madinah, Saudi Arabia',
    duration: '21 Days / 20 Nights',
    departureDate: '2026-10-05',
    returnDate: '2026-10-26',
    costPrice: 220000,
    sellingPrice: 275000,
    availableSeats: 8,
    totalSeats: 50,
    description: 'Affordable family Umrah package with reliable 3-star hotels, 24-hour shuttle service to Haram in Makkah, and central Markazia hotel in Madinah.',
    inclusions: [
      'Direct Flights from Lahore / Karachi to Jeddah',
      'Electronic Umrah Visa & Insurance',
      '11 Nights Makkah Hotel with 24/7 Free AC Shuttle Service',
      '9 Nights Madinah Markazia Hotel (350m Walk to Masjid An-Nabawi)',
      'AC Group Bus Transport for all routes',
      'Full Ziyarat in Makkah & Madinah with Group Leader',
      'Safir Travel Umrah Guide Kit & Bag'
    ],
    exclusions: ['Meals', 'Personal Porter Charges'],
    termsAndConditions: 'Sharing room basis (4-5 persons). Minimum group size 15 pilgrims.',
    status: 'Active',
    coverImage: '/images/packages/umrah-economy.svg',
    galleryImages: [
      {
        id: 'img-4',
        url: '/images/packages/umrah-economy.svg',
        caption: 'Pilgrims at Holy Kaaba',
        isCover: true
      }
    ],
    featured: false,
    createdAt: '2025-02-01'
  },
  {
    id: 'pkg-3',
    packageCode: 'PKG-HAJ-2026',
    packageName: 'Hajj 2026 Shifting & Non-Shifting Packages',
    packageType: 'Hajj',
    destination: 'Makkah, Madinah, Mina, Arafat, Saudi Arabia',
    duration: '35 - 40 Days',
    departureDate: '2026-05-20',
    returnDate: '2026-06-30',
    costPrice: 1350000,
    sellingPrice: 1600000,
    availableSeats: 12,
    totalSeats: 40,
    description: 'Comprehensive Private Hajj Scheme package in VIP Maktab (Category A) with air-conditioned gypsum tents in Mina, buffet meals, and seasoned religious scholars guidance.',
    inclusions: [
      'Return PIA / Saudia Hajj Flights',
      'Hajj Visa and Saudi Ministry Permit',
      'Maktab Category A Tents in Mina with AC and Sofa Beds',
      'Makkah Clock Tower Hotel (Pre/Post Hajj) + Aziziya Luxury Building',
      'Madinah 5-Star Hotel near Haram with Full Board Meals',
      'Private High-Speed Train & VIP Bus Transport',
      'Full Qurbani (Sacrifice) Arranged',
      'Daily 3-time Fresh Pakistani Buffet Meals'
    ],
    exclusions: ['Personal laundry and medical expenses outside KSA insurance'],
    termsAndConditions: 'Subject to Saudi Ministry of Hajj & Umrah quota guidelines. Biometric enrollment mandatory.',
    status: 'Upcoming',
    coverImage: '/images/packages/hajj-package.svg',
    galleryImages: [
      {
        id: 'img-5',
        url: '/images/packages/hajj-package.svg',
        caption: 'Makkah Clock Tower & Holy Kaaba',
        isCover: true
      }
    ],
    featured: true,
    createdAt: '2025-01-20'
  },
  {
    id: 'pkg-4',
    packageCode: 'PKG-INT-BAKU-04',
    packageName: '7 Days Baku & Shahdag Winter / Summer Special',
    packageType: 'International Tours',
    destination: 'Baku, Gabala & Shahdag, Azerbaijan',
    duration: '7 Days / 6 Nights',
    departureDate: '2026-09-20',
    returnDate: '2026-09-27',
    costPrice: 195000,
    sellingPrice: 245000,
    availableSeats: 14,
    totalSeats: 25,
    description: 'Explore the land of fire: Old City (Icherisheher), Flame Towers, Heydar Aliyev Centre, Cable car in Gabala, and Mountain resort in Shahdag.',
    inclusions: [
      'Return Air Tickets on Azerbaijan Airlines / Fly Jinnah',
      'Azerbaijan Electronic Visa (ASAN Visa)',
      '4 Nights in Baku 4-Star Central Hotel with Breakfast',
      '2 Nights in Gabala Mountain Resort with Breakfast',
      'All Sightseeing Tours in Private Luxury Mercedes Sprinter',
      'Professional English & Urdu Speaking Tour Guide',
      'Tufandag Cable Car Tickets Included'
    ],
    exclusions: ['Lunches and Dinners', 'Personal Tips'],
    termsAndConditions: 'Valid passport with at least 6 months validity. Price based on twin sharing.',
    status: 'Active',
    coverImage: '/images/packages/baku-tour.svg',
    galleryImages: [
      {
        id: 'img-6',
        url: '/images/packages/baku-tour.svg',
        caption: 'Flame Towers Baku Skyline',
        isCover: true
      }
    ],
    featured: true,
    createdAt: '2025-03-01'
  },
  {
    id: 'pkg-5',
    packageCode: 'PKG-DOM-SKD-05',
    packageName: '8 Days Paradise Skardu & Shangrila Resort Tour',
    packageType: 'Pakistan Tours',
    destination: 'Skardu, Shigar, Khaplu & Deosai Plains, Pakistan',
    duration: '8 Days / 7 Nights',
    departureDate: '2026-09-10',
    returnDate: '2026-09-17',
    costPrice: 110000,
    sellingPrice: 145000,
    availableSeats: 6,
    totalSeats: 20,
    description: 'Experience Northern Pakistan: Lower Kachura Lake (Shangrila), Upper Kachura, Katpana Cold Desert, Shigar Fort, Khaplu Palace & Deosai National Park.',
    inclusions: [
      'Luxury 4x4 Prado / Grand Cabin Transportation from Islamabad',
      '7 Nights Premium Hotel Accommodations with Breakfast',
      '4x4 Jeep Safari for Deosai Plains & Katpana Desert',
      'Bonfire & Musical Night in Shigar',
      'Toll taxes, driver expenses, fuel and professional tour leader'
    ],
    exclusions: ['Flight tickets (optional air package available)', 'Lunches/Dinners'],
    termsAndConditions: 'Suitable for families and couples. Weather dependent itinerary modifications.',
    status: 'Active',
    coverImage: '/images/packages/skardu-tour.svg',
    galleryImages: [
      {
        id: 'img-7',
        url: '/images/packages/skardu-tour.svg',
        caption: 'Shangrila Resort Lake Skardu',
        isCover: true
      }
    ],
    featured: false,
    createdAt: '2025-04-10'
  }
];

const initialBookings: Booking[] = [
  {
    id: 'bk-1',
    bookingNumber: 'BK-2026-0041',
    customerId: 'cust-1',
    customerName: 'Haji Abdul Rashid',
    customerPhone: '0300-8421901',
    customerCnic: '35201-8472910-1',
    serviceType: 'Umrah',
    bookingDate: '2026-08-01',
    travelDate: '2026-09-15',
    returnDate: '2026-09-29',
    passengers: [
      {
        id: 'pax-1',
        title: 'Mr',
        fullName: 'Abdul Rashid',
        gender: 'Male',
        passengerType: 'Adult',
        dateOfBirth: '1968-04-12',
        passportNumber: 'PK7482910',
        passportExpiry: '2032-03-09',
        cnic: '35201-8472910-1',
        ticketNumber: '065-4829104821',
        seatNumber: '14A'
      },
      {
        id: 'pax-2',
        title: 'Mrs',
        fullName: 'Kulsoom Bibi',
        gender: 'Female',
        passengerType: 'Adult',
        dateOfBirth: '1972-08-20',
        passportNumber: 'PK7482911',
        passportExpiry: '2032-05-14',
        cnic: '35201-9283719-2',
        ticketNumber: '065-4829104822',
        seatNumber: '14B'
      }
    ],
    supplierName: 'Swissotel Al Maqam Makkah & Saudia Airlines',
    costPrice: 760000,
    sellingPrice: 930000,
    paidAmount: 780000,
    remainingAmount: 150000,
    status: 'Confirmed',
    notes: 'Double room required on high floor in Makkah.',
    assignedStaff: 'Fatima Zahra',
    umrahDetail: {
      packageId: 'pkg-1',
      packageName: '14 Days Executive VIP Umrah Package',
      makkahHotel: 'Swissotel Al Maqam Makkah',
      makkahNights: 7,
      makkahRoomType: 'Double',
      makkahCheckIn: '2026-09-15',
      makkahCheckOut: '2026-09-22',
      madinahHotel: 'Anwar Al Madinah Mövenpick',
      madinahNights: 6,
      madinahRoomType: 'Double',
      madinahCheckIn: '2026-09-22',
      madinahCheckOut: '2026-09-28',
      transportType: 'GMC',
      transportRoute: 'Jeddah Airport - Makkah Hotel - Madinah Hotel - Madinah Airport',
      ziyaratIncluded: true,
      visaStatus: 'Issued',
      visaNumber: 'UMR-94820194'
    },
    createdAt: '2026-08-01',
    updatedAt: '2026-08-10'
  },
  {
    id: 'bk-2',
    bookingNumber: 'BK-2026-0042',
    customerId: 'cust-2',
    customerName: 'Muhammad Kashif',
    customerPhone: '0321-9876543',
    customerCnic: '42101-9283741-3',
    serviceType: 'Flight',
    bookingDate: '2026-08-05',
    travelDate: '2026-08-25',
    returnDate: '2026-09-02',
    passengers: [
      {
        id: 'pax-3',
        title: 'Mr',
        fullName: 'Muhammad Kashif',
        gender: 'Male',
        passengerType: 'Adult',
        passportNumber: 'PK9284711',
        passportExpiry: '2031-07-14',
        ticketNumber: '214-9821048291',
        seatNumber: '18C'
      }
    ],
    supplierName: 'Pakistan International Airlines (PIA)',
    costPrice: 95000,
    sellingPrice: 115000,
    paidAmount: 115000,
    remainingAmount: 0,
    status: 'Ticketed',
    notes: 'Karachi to Dubai round trip ticket on PIA PK-213.',
    assignedStaff: 'Fatima Zahra',
    flightDetail: {
      airline: 'Pakistan International Airlines (PIA)',
      flightNumber: 'PK-213',
      pnr: 'PKX79W',
      ticketNumber: '214-9821048291',
      departureAirport: 'Jinnah International Airport, Karachi (KHI)',
      arrivalAirport: 'Dubai International Airport, Terminal 1 (DXB)',
      departureDateTime: '2026-08-25 08:30',
      arrivalDateTime: '2026-08-25 10:15',
      returnFlightNumber: 'PK-214',
      returnDepartureAirport: 'Dubai International Airport (DXB)',
      returnArrivalAirport: 'Karachi Airport (KHI)',
      returnDepartureDateTime: '2026-09-02 12:45',
      returnArrivalDateTime: '2026-09-02 16:00',
      cabinClass: 'Economy',
      baggageAllowance: '30 KG Check-in + 7 KG Hand Carry',
      tripType: 'Round Trip'
    },
    createdAt: '2026-08-05',
    updatedAt: '2026-08-06'
  },
  {
    id: 'bk-3',
    bookingNumber: 'BK-2026-0043',
    customerId: 'cust-3',
    customerName: 'Dr. Zainab Malik',
    customerPhone: '0333-5129844',
    customerCnic: '61101-3847291-8',
    serviceType: 'Tour Package',
    bookingDate: '2026-08-10',
    travelDate: '2026-09-20',
    returnDate: '2026-09-27',
    passengers: [
      {
        id: 'pax-4',
        title: 'Mrs',
        fullName: 'Dr. Zainab Malik',
        gender: 'Female',
        passengerType: 'Adult',
        passportNumber: 'PK3829104',
        passportExpiry: '2033-01-19'
      },
      {
        id: 'pax-5',
        title: 'Mr',
        fullName: 'Taimur Malik',
        gender: 'Male',
        passengerType: 'Adult',
        passportNumber: 'PK3829105',
        passportExpiry: '2033-02-10'
      }
    ],
    supplierName: 'Dubai Royal Star Tourism LLC',
    costPrice: 390000,
    sellingPrice: 490000,
    paidAmount: 410000,
    remainingAmount: 80000,
    status: 'Confirmed',
    notes: 'Couple Baku Package with Shahdag Mountain tour.',
    assignedStaff: 'Muhammad Usman',
    tourPackageDetail: {
      packageId: 'pkg-4',
      packageName: '7 Days Baku & Shahdag Winter / Summer Special',
      packageType: 'International Tours',
      destination: 'Baku & Shahdag, Azerbaijan',
      duration: '7 Days / 6 Nights',
      departureDate: '2026-09-20',
      returnDate: '2026-09-27',
      inclusions: ['Flights', '4-Star Hotels', 'Tours', 'Transfers', 'Visa']
    },
    createdAt: '2026-08-10',
    updatedAt: '2026-08-12'
  },
  {
    id: 'bk-4',
    bookingNumber: 'BK-2026-0044',
    customerId: 'cust-4',
    customerName: 'Chaudhary Nisar Ahmed',
    customerPhone: '0302-7788990',
    customerCnic: '34101-2948192-5',
    serviceType: 'Hajj',
    bookingDate: '2026-08-12',
    travelDate: '2026-05-20',
    returnDate: '2026-06-30',
    passengers: [
      {
        id: 'pax-6',
        title: 'Mr',
        fullName: 'Chaudhary Nisar Ahmed',
        gender: 'Male',
        passengerType: 'Adult',
        passportNumber: 'PK1948291',
        passportExpiry: '2034-05-09',
        cnic: '34101-2948192-5'
      },
      {
        id: 'pax-7',
        title: 'Mrs',
        fullName: 'Parveen Nisar',
        gender: 'Female',
        passengerType: 'Adult',
        passportNumber: 'PK1948292',
        passportExpiry: '2034-05-09',
        cnic: '34101-3849102-6'
      }
    ],
    supplierName: 'Saudi Ministry of Hajj & Safir Hajj Group',
    costPrice: 2700000,
    sellingPrice: 3200000,
    paidAmount: 2600000,
    remainingAmount: 600000,
    status: 'Reserved',
    notes: 'Private Hajj 2026 Category A Maktab registration.',
    assignedStaff: 'Tariq Mahmood',
    hajjDetail: {
      packageId: 'pkg-3',
      packageName: 'Hajj 2026 Shifting & Non-Shifting Packages',
      packageCategory: 'Executive / 5-Star',
      maktabNumber: 'Maktab # 04 (Category A VIP Mina)',
      makkahHotel: 'Makkah Clock Tower Hotel',
      madinahHotel: 'Anwar Al Madinah Mövenpick',
      aziziyaBuilding: 'Safir Executive Tower Aziziya',
      tentNumberMina: 'Tent Block B-12',
      transportIncluded: true,
      qurbaniIncluded: true
    },
    createdAt: '2026-08-12',
    updatedAt: '2026-08-14'
  },
  {
    id: 'bk-5',
    bookingNumber: 'BK-2026-0045',
    customerId: 'cust-5',
    customerName: 'Syed Ali Raza',
    customerPhone: '0345-9012345',
    customerCnic: '17301-4829104-9',
    serviceType: 'Visa',
    bookingDate: '2026-08-14',
    travelDate: '2026-09-01',
    passengers: [
      {
        id: 'pax-8',
        title: 'Mr',
        fullName: 'Syed Ali Raza',
        gender: 'Male',
        passengerType: 'Adult',
        passportNumber: 'PK8472918',
        passportExpiry: '2030-09-11',
        cnic: '17301-4829104-9'
      }
    ],
    supplierName: 'Saudi Visa Agency Network',
    costPrice: 45000,
    sellingPrice: 65000,
    paidAmount: 30000,
    remainingAmount: 35000,
    status: 'Confirmed',
    notes: 'Saudi 1-Year Multiple Entry Tourist Visa.',
    assignedStaff: 'Fatima Zahra',
    visaDetail: {
      country: 'Saudi Arabia',
      visaType: 'Tourist / Visit',
      applicationDate: '2026-08-14',
      submissionDate: '2026-08-15',
      expectedDate: '2026-08-18',
      visaStatus: 'Processing',
      entryType: 'Multiple Entry',
      durationDays: 365
    },
    createdAt: '2026-08-14',
    updatedAt: '2026-08-15'
  }
];

const initialPayments: Payment[] = [
  {
    id: 'pay-1',
    paymentNumber: 'PAY-2026-0081',
    date: '2026-08-01',
    customerId: 'cust-1',
    customerName: 'Haji Abdul Rashid',
    bookingId: 'bk-1',
    bookingNumber: 'BK-2026-0041',
    serviceType: 'Umrah',
    amount: 500000,
    paymentMethod: 'Bank Transfer',
    companyBankAccountId: 'cba-1',
    companyBankAccountName: 'Meezan Bank Limited',
    transactionReference: 'TRX-MEZN-849201948',
    notes: '50% initial advance for VIP Umrah Package.',
    receivedBy: 'Asad Ali',
    createdAt: '2026-08-01'
  },
  {
    id: 'pay-2',
    paymentNumber: 'PAY-2026-0082',
    date: '2026-08-10',
    customerId: 'cust-1',
    customerName: 'Haji Abdul Rashid',
    bookingId: 'bk-1',
    bookingNumber: 'BK-2026-0041',
    serviceType: 'Umrah',
    amount: 280000,
    paymentMethod: 'Cash',
    notes: 'Cash received at office counter.',
    receivedBy: 'Tariq Mahmood',
    createdAt: '2026-08-10'
  },
  {
    id: 'pay-3',
    paymentNumber: 'PAY-2026-0083',
    date: '2026-08-05',
    customerId: 'cust-2',
    customerName: 'Muhammad Kashif',
    bookingId: 'bk-2',
    bookingNumber: 'BK-2026-0042',
    serviceType: 'Flight',
    amount: 115000,
    paymentMethod: 'Easypaisa',
    easypaisaNumber: '0300-8456789',
    transactionReference: 'EP-TRX-948102948',
    notes: 'Full payment for PIA Karachi-Dubai return ticket via Easypaisa.',
    receivedBy: 'Asad Ali',
    createdAt: '2026-08-05'
  },
  {
    id: 'pay-4',
    paymentNumber: 'PAY-2026-0084',
    date: '2026-08-11',
    customerId: 'cust-3',
    customerName: 'Dr. Zainab Malik',
    bookingId: 'bk-3',
    bookingNumber: 'BK-2026-0043',
    serviceType: 'Tour Package',
    amount: 410000,
    paymentMethod: 'JazzCash',
    jazzcashNumber: '0301-8456789',
    transactionReference: 'JC-TRX-581928491',
    notes: 'Package advance via JazzCash mobile account.',
    receivedBy: 'Asad Ali',
    createdAt: '2026-08-11'
  },
  {
    id: 'pay-5',
    paymentNumber: 'PAY-2026-0085',
    date: '2026-08-12',
    customerId: 'cust-4',
    customerName: 'Chaudhary Nisar Ahmed',
    bookingId: 'bk-4',
    bookingNumber: 'BK-2026-0044',
    serviceType: 'Hajj',
    amount: 2600000,
    paymentMethod: 'Bank Transfer',
    companyBankAccountId: 'cba-1',
    companyBankAccountName: 'Meezan Bank Limited',
    transactionReference: 'TRX-MCB-TO-MEZN-948192',
    notes: 'Pay order transfer for Hajj 2026 package registration.',
    receivedBy: 'Asad Ali',
    createdAt: '2026-08-12'
  },
  {
    id: 'pay-6',
    paymentNumber: 'PAY-2026-0086',
    date: '2026-08-14',
    customerId: 'cust-5',
    customerName: 'Syed Ali Raza',
    bookingId: 'bk-5',
    bookingNumber: 'BK-2026-0045',
    serviceType: 'Visa',
    amount: 30000,
    paymentMethod: 'Cash',
    notes: 'Visa processing advance fee.',
    receivedBy: 'Fatima Zahra',
    createdAt: '2026-08-14'
  }
];

const initialExpenses: Expense[] = [
  {
    id: 'exp-1',
    expenseNumber: 'EXP-2026-0018',
    date: '2026-08-01',
    category: 'Office Rent',
    supplierOrPayee: 'Al-Hafeez Heights Plaza Management',
    amount: 180000,
    paymentMethod: 'Bank Transfer',
    companyBankAccountId: 'cba-2',
    companyBankAccountName: 'Habib Bank Limited (HBL)',
    description: 'Monthly office rent for Suite 402 for August 2026.',
    recordedBy: 'Asad Ali',
    createdAt: '2026-08-01'
  },
  {
    id: 'exp-2',
    expenseNumber: 'EXP-2026-0019',
    date: '2026-08-05',
    category: 'Utility Bills',
    supplierOrPayee: 'LESCO & PTCL',
    amount: 45000,
    paymentMethod: 'Bank Transfer',
    companyBankAccountId: 'cba-1',
    companyBankAccountName: 'Meezan Bank Limited',
    description: 'Electricity bill and high-speed fiber internet.',
    recordedBy: 'Asad Ali',
    createdAt: '2026-08-05'
  },
  {
    id: 'exp-3',
    expenseNumber: 'EXP-2026-0020',
    date: '2026-08-08',
    category: 'Marketing & Ads',
    supplierOrPayee: 'Meta & Google Ads Pakistan',
    amount: 65000,
    paymentMethod: 'Bank Transfer',
    companyBankAccountId: 'cba-2',
    companyBankAccountName: 'Habib Bank Limited (HBL)',
    description: 'Social media campaigns for Umrah September & Baku tour packages.',
    recordedBy: 'Muhammad Usman',
    createdAt: '2026-08-08'
  },
  {
    id: 'exp-4',
    expenseNumber: 'EXP-2026-0021',
    date: '2026-08-12',
    category: 'Staff Refreshment',
    supplierOrPayee: 'Metro Cash & Carry / Office Kitchen',
    amount: 18500,
    paymentMethod: 'Cash',
    description: 'Tea, coffee, mineral water, and guest refreshments for clients.',
    recordedBy: 'Bilal Ahmed',
    createdAt: '2026-08-12'
  }
];

const initialInvoices: Invoice[] = [
  {
    id: 'inv-1',
    invoiceNumber: 'INV-2026-0051',
    date: '2026-08-01',
    dueDate: '2026-09-01',
    customerId: 'cust-1',
    customerName: 'Haji Abdul Rashid',
    customerPhone: '0300-8421901',
    customerAddress: 'House 42, Block B, Faisal Town, Lahore',
    customerCnic: '35201-8472910-1',
    customerPassport: 'PK7482910',
    bookingId: 'bk-1',
    bookingNumber: 'BK-2026-0041',
    serviceType: 'Umrah',
    items: [
      {
        id: 'item-1',
        description: '14 Days VIP Executive Umrah Package (2 Persons - Double Sharing)',
        quantity: 2,
        unitPrice: 465000,
        total: 930000
      }
    ],
    subtotal: 930000,
    discount: 0,
    tax: 0,
    totalAmount: 930000,
    paidAmount: 780000,
    remainingAmount: 150000,
    paymentStatus: 'Partially Paid',
    paymentMethod: 'Bank Transfer',
    notes: 'Remaining balance PKR 150,000 to be cleared prior to passport collection/voucher handover.',
    terms: 'Tickets and hotel reservations are confirmed. In case of cancellation, standard airline and hotel penalty charges apply.',
    createdBy: 'Asad Ali',
    createdAt: '2026-08-01'
  },
  {
    id: 'inv-2',
    invoiceNumber: 'INV-2026-0052',
    date: '2026-08-05',
    dueDate: '2026-08-05',
    customerId: 'cust-2',
    customerName: 'Muhammad Kashif',
    customerPhone: '0321-9876543',
    customerAddress: 'Clifton Block 4, Karachi',
    customerCnic: '42101-9283741-3',
    customerPassport: 'PK9284711',
    bookingId: 'bk-2',
    bookingNumber: 'BK-2026-0042',
    serviceType: 'Flight',
    items: [
      {
        id: 'item-2',
        description: 'PIA Return Ticket (Karachi - Dubai - Karachi) PNR: PKX79W',
        quantity: 1,
        unitPrice: 115000,
        total: 115000
      }
    ],
    subtotal: 115000,
    discount: 0,
    tax: 0,
    totalAmount: 115000,
    paidAmount: 115000,
    remainingAmount: 0,
    paymentStatus: 'Paid',
    paymentMethod: 'Easypaisa',
    notes: 'Fully paid. E-Ticket issued.',
    terms: 'Non-refundable within 24 hours of departure. Date change fees PKR 15,000 + fare difference.',
    createdBy: 'Fatima Zahra',
    createdAt: '2026-08-05'
  },
  {
    id: 'inv-3',
    invoiceNumber: 'INV-2026-0053',
    date: '2026-08-10',
    dueDate: '2026-09-10',
    customerId: 'cust-3',
    customerName: 'Dr. Zainab Malik',
    customerPhone: '0333-5129844',
    customerAddress: 'Street 15, Sector F-7/2, Islamabad',
    customerCnic: '61101-3847291-8',
    customerPassport: 'PK3829104',
    bookingId: 'bk-3',
    bookingNumber: 'BK-2026-0043',
    serviceType: 'Tour Package',
    items: [
      {
        id: 'item-3',
        description: '7 Days Baku & Shahdag Couple Tour Package',
        quantity: 2,
        unitPrice: 245000,
        total: 490000
      }
    ],
    subtotal: 490000,
    discount: 0,
    tax: 0,
    totalAmount: 490000,
    paidAmount: 410000,
    remainingAmount: 80000,
    paymentStatus: 'Partially Paid',
    paymentMethod: 'JazzCash',
    notes: 'Remaining PKR 80,000 due before travel departure.',
    terms: 'Package includes 4-star hotels, transfers, daily breakfast and guided tours.',
    createdBy: 'Muhammad Usman',
    createdAt: '2026-08-10'
  },
  {
    id: 'inv-4',
    invoiceNumber: 'INV-2026-0054',
    date: '2026-08-12',
    dueDate: '2026-11-01',
    customerId: 'cust-4',
    customerName: 'Chaudhary Nisar Ahmed',
    customerPhone: '0302-7788990',
    customerAddress: 'G.T. Road, Model Town, Gujranwala',
    customerCnic: '34101-2948192-5',
    customerPassport: 'PK1948291',
    bookingId: 'bk-4',
    bookingNumber: 'BK-2026-0044',
    serviceType: 'Hajj',
    items: [
      {
        id: 'item-4',
        description: 'Private Hajj 2026 Category A VIP Package (2 Pilgrims)',
        quantity: 2,
        unitPrice: 1600000,
        total: 3200000
      }
    ],
    subtotal: 3200000,
    discount: 0,
    tax: 0,
    totalAmount: 3200000,
    paidAmount: 2600000,
    remainingAmount: 600000,
    paymentStatus: 'Partially Paid',
    paymentMethod: 'Bank Transfer',
    notes: '2nd installment due by 1st November 2026.',
    terms: 'Subject to Ministry of Religious Affairs regulations.',
    createdBy: 'Tariq Mahmood',
    createdAt: '2026-08-12'
  },
  {
    id: 'inv-5',
    invoiceNumber: 'INV-2026-0055',
    date: '2026-08-14',
    dueDate: '2026-08-20',
    customerId: 'cust-5',
    customerName: 'Syed Ali Raza',
    customerPhone: '0345-9012345',
    customerAddress: 'University Road, Hayatabad, Peshawar',
    customerCnic: '17301-4829104-9',
    customerPassport: 'PK8472918',
    bookingId: 'bk-5',
    bookingNumber: 'BK-2026-0045',
    serviceType: 'Visa',
    items: [
      {
        id: 'item-5',
        description: 'Saudi Arabia 1-Year Multiple Entry Tourist eVisa with Medical Insurance',
        quantity: 1,
        unitPrice: 65000,
        total: 65000
      }
    ],
    subtotal: 65000,
    discount: 0,
    tax: 0,
    totalAmount: 65000,
    paidAmount: 30000,
    remainingAmount: 35000,
    paymentStatus: 'Partially Paid',
    paymentMethod: 'Cash',
    notes: 'Balance PKR 35,000 payable upon visa approval.',
    terms: 'Visa approval is at the discretion of Saudi Ministry of Foreign Affairs.',
    createdBy: 'Fatima Zahra',
    createdAt: '2026-08-14'
  }
];

const initialReceipts: Receipt[] = [
  {
    id: 'rec-1',
    receiptNumber: 'REC-2026-0081',
    paymentId: 'pay-1',
    paymentNumber: 'PAY-2026-0081',
    date: '2026-08-01',
    customerId: 'cust-1',
    customerName: 'Haji Abdul Rashid',
    customerPhone: '0300-8421901',
    bookingId: 'bk-1',
    bookingNumber: 'BK-2026-0041',
    serviceType: 'Umrah',
    amountPaid: 500000,
    paymentMethod: 'Bank Transfer',
    companyBankAccountName: 'Meezan Bank Limited (Acct: 02010103948291)',
    transactionReference: 'TRX-MEZN-849201948',
    totalBookingAmount: 930000,
    totalPaidToDate: 500000,
    remainingBalance: 430000,
    notes: 'Initial bank transfer received for Umrah.',
    receivedBy: 'Asad Ali',
    createdAt: '2026-08-01'
  },
  {
    id: 'rec-2',
    receiptNumber: 'REC-2026-0082',
    paymentId: 'pay-2',
    paymentNumber: 'PAY-2026-0082',
    date: '2026-08-10',
    customerId: 'cust-1',
    customerName: 'Haji Abdul Rashid',
    customerPhone: '0300-8421901',
    bookingId: 'bk-1',
    bookingNumber: 'BK-2026-0041',
    serviceType: 'Umrah',
    amountPaid: 280000,
    paymentMethod: 'Cash',
    totalBookingAmount: 930000,
    totalPaidToDate: 780000,
    remainingBalance: 150000,
    notes: 'Second installment received in cash at Lahore office.',
    receivedBy: 'Tariq Mahmood',
    createdAt: '2026-08-10'
  },
  {
    id: 'rec-3',
    receiptNumber: 'REC-2026-0083',
    paymentId: 'pay-3',
    paymentNumber: 'PAY-2026-0083',
    date: '2026-08-05',
    customerId: 'cust-2',
    customerName: 'Muhammad Kashif',
    customerPhone: '0321-9876543',
    bookingId: 'bk-2',
    bookingNumber: 'BK-2026-0042',
    serviceType: 'Flight',
    amountPaid: 115000,
    paymentMethod: 'Easypaisa',
    transactionReference: 'EP-TRX-948102948',
    totalBookingAmount: 115000,
    totalPaidToDate: 115000,
    remainingBalance: 0,
    notes: 'Full payment received via Easypaisa.',
    receivedBy: 'Asad Ali',
    createdAt: '2026-08-05'
  },
  {
    id: 'rec-4',
    receiptNumber: 'REC-2026-0084',
    paymentId: 'pay-4',
    paymentNumber: 'PAY-2026-0084',
    date: '2026-08-11',
    customerId: 'cust-3',
    customerName: 'Dr. Zainab Malik',
    customerPhone: '0333-5129844',
    bookingId: 'bk-3',
    bookingNumber: 'BK-2026-0043',
    serviceType: 'Tour Package',
    amountPaid: 410000,
    paymentMethod: 'JazzCash',
    transactionReference: 'JC-TRX-581928491',
    totalBookingAmount: 490000,
    totalPaidToDate: 410000,
    remainingBalance: 80000,
    notes: 'Tour advance received via JazzCash.',
    receivedBy: 'Asad Ali',
    createdAt: '2026-08-11'
  },
  {
    id: 'rec-5',
    receiptNumber: 'REC-2026-0085',
    paymentId: 'pay-5',
    paymentNumber: 'PAY-2026-0085',
    date: '2026-08-12',
    customerId: 'cust-4',
    customerName: 'Chaudhary Nisar Ahmed',
    customerPhone: '0302-7788990',
    bookingId: 'bk-4',
    bookingNumber: 'BK-2026-0044',
    serviceType: 'Hajj',
    amountPaid: 2600000,
    paymentMethod: 'Bank Transfer',
    companyBankAccountName: 'Meezan Bank Limited (Acct: 02010103948291)',
    transactionReference: 'TRX-MCB-TO-MEZN-948192',
    totalBookingAmount: 3200000,
    totalPaidToDate: 2600000,
    remainingBalance: 600000,
    notes: 'Hajj registration advance via Pay Order / Interbank transfer.',
    receivedBy: 'Asad Ali',
    createdAt: '2026-08-12'
  },
  {
    id: 'rec-6',
    receiptNumber: 'REC-2026-0086',
    paymentId: 'pay-6',
    paymentNumber: 'PAY-2026-0086',
    date: '2026-08-14',
    customerId: 'cust-5',
    customerName: 'Syed Ali Raza',
    customerPhone: '0345-9012345',
    bookingId: 'bk-5',
    bookingNumber: 'BK-2026-0045',
    serviceType: 'Visa',
    amountPaid: 30000,
    paymentMethod: 'Cash',
    totalBookingAmount: 65000,
    totalPaidToDate: 30000,
    remainingBalance: 35000,
    notes: 'Visa processing advance fee.',
    receivedBy: 'Fatima Zahra',
    createdAt: '2026-08-14'
  }
];

const initialVouchers: Voucher[] = [
  {
    id: 'vch-1',
    voucherNumber: 'VCH-2026-0031',
    bookingId: 'bk-1',
    bookingNumber: 'BK-2026-0041',
    serviceType: 'Umrah',
    customerId: 'cust-1',
    customerName: 'Haji Abdul Rashid',
    passengerNames: ['Abdul Rashid', 'Kulsoom Bibi'],
    issueDate: '2026-08-10',
    validUntil: '2026-09-30',
    confirmationDetails: 'KSA MoFA Group # 849201 - Swissotel Confirmation: SW-98421 - Anwar Madinah Confirmation: ANW-58291',
    serviceSummary: '14 Days VIP Umrah: 7 Nights Swissotel Makkah (Double) + 6 Nights Anwar Al Madinah (Double) + Private GMC Transport (Jeddah-Makkah-Madinah-Airport) + Complete Ziyarat.',
    supplierDetails: 'Al-Bait Transport KSA (+966 50 123 4567) & Swissotel Front Desk (+966 12 571 7333)',
    emergencyContact: 'Safir Saudi Ground Representative: Mr. Abu Fahad (+966 54 889 1234) / Safir Pakistan: +92 300 8456789',
    termsAndConditions: '1. Please present this original voucher along with passports upon hotel check-in.\n2. Standard check-in time is 16:00 and check-out is 12:00.\n3. Transport driver will arrive at airport pickup area 30 minutes after flight landing.',
    status: 'Active',
    createdAt: '2026-08-10'
  },
  {
    id: 'vch-2',
    voucherNumber: 'VCH-2026-0032',
    bookingId: 'bk-2',
    bookingNumber: 'BK-2026-0042',
    serviceType: 'Flight',
    customerId: 'cust-2',
    customerName: 'Muhammad Kashif',
    passengerNames: ['Muhammad Kashif'],
    issueDate: '2026-08-05',
    validUntil: '2026-09-05',
    confirmationDetails: 'PIA PNR: PKX79W - E-Ticket # 214-9821048291',
    serviceSummary: 'PIA PK-213 KHI to DXB (25/08/2026 08:30) & PK-214 DXB to KHI (02/09/2026 12:45). Economy Class with 30 KG Baggage.',
    supplierDetails: 'Pakistan International Airlines (PIA)',
    emergencyContact: 'PIA Airport Helpdesk: +92 21 111 786 786 / Safir Ticketing: +92 302 4567892',
    termsAndConditions: 'Airport reporting time is 4 hours prior to departure for international flights. Please carry valid passport and visa.',
    status: 'Active',
    createdAt: '2026-08-05'
  },
  {
    id: 'vch-3',
    voucherNumber: 'VCH-2026-0033',
    bookingId: 'bk-4',
    bookingNumber: 'BK-2026-0044',
    serviceType: 'Hajj',
    customerId: 'cust-4',
    customerName: 'Chaudhary Nisar Ahmed',
    passengerNames: ['Chaudhary Nisar Ahmed', 'Parveen Nisar'],
    issueDate: '2026-08-12',
    validUntil: '2026-07-05',
    confirmationDetails: 'MoHU Permit # HAJ-PK-2026-9481 - Maktab # 04 VIP Category A - Tent Block B-12 Mina',
    serviceSummary: 'Hajj 2026 VIP Package: Makkah Clock Tower Hotel + Aziziya Luxury Tower + Anwar Al Madinah + Air-Conditioned Gypsum Tents in Mina with sofa beds & buffet catering.',
    supplierDetails: 'Ministry of Hajj Saudi Arabia & Safir Hajj Affairs',
    emergencyContact: 'Safir Hajj Mission Leader: Maulana Tariq (+966 50 786 1122) / 24/7 Helpline: +92 300 8456789',
    termsAndConditions: 'Nusuk Card and original Hajj Permit must remain with the pilgrim at all times during sacred rites in Mina, Arafat, Muzdalifah.',
    status: 'Active',
    createdAt: '2026-08-12'
  },
  {
    id: 'vch-4',
    voucherNumber: 'VCH-2026-0034',
    bookingId: 'bk-3',
    bookingNumber: 'BK-2026-0043',
    serviceType: 'Tour Package',
    customerId: 'cust-3',
    customerName: 'Dr. Zainab Malik',
    passengerNames: ['Dr. Zainab Malik', 'Taimur Malik'],
    issueDate: '2026-08-10',
    validUntil: '2026-10-05',
    confirmationDetails: 'Baku Tourism Confirmation: BK-94819 - Shahdag Resort Ref: SHD-38291',
    serviceSummary: '7 Days Baku & Shahdag Tour: 4 Nights Baku 4-Star Central Hotel + 2 Nights Gabala Mountain Resort + Private Airport & Sightseeing Transfers + Tufandag Cable Car passes.',
    supplierDetails: 'Azerbaijan Tour Operators Network',
    emergencyContact: 'Baku Ground Guide: Mr. Ruslan (+994 50 123 4567) / Safir Pakistan: +92 300 8456789',
    termsAndConditions: 'Please show this voucher at hotel reception and tour guide vehicle upon arrival at Heydar Aliyev International Airport.',
    status: 'Active',
    createdAt: '2026-08-10'
  },
  {
    id: 'vch-5',
    voucherNumber: 'VCH-2026-0035',
    bookingId: 'bk-5',
    bookingNumber: 'BK-2026-0045',
    serviceType: 'Visa',
    customerId: 'cust-5',
    customerName: 'Syed Ali Raza',
    passengerNames: ['Syed Ali Raza'],
    issueDate: '2026-08-14',
    validUntil: '2027-08-14',
    confirmationDetails: 'Saudi MoFA Application Ref # E-849201948 - Embassy Submission Slip # 294819',
    serviceSummary: 'Saudi Arabia 1-Year Multiple Entry Tourist Visa Application Confirmation & Embassy Submission Document with Medical Insurance Coverage.',
    supplierDetails: 'Saudi Ministry of Foreign Affairs / Gerrys Visa Services',
    emergencyContact: 'Safir Visa Desk: +92 300 8456789 / Email: visa@safir.com',
    termsAndConditions: 'Maximum stay allowed per entry is 90 days. Keep electronic copy on smartphone while entering kingdom ports.',
    status: 'Active',
    createdAt: '2026-08-14'
  },
  {
    id: 'vch-6',
    voucherNumber: 'VCH-2026-0036',
    bookingId: 'bk-1',
    bookingNumber: 'BK-2026-0041',
    serviceType: 'Hotel',
    customerId: 'cust-1',
    customerName: 'Haji Abdul Rashid',
    passengerNames: ['Abdul Rashid', 'Kulsoom Bibi'],
    issueDate: '2026-08-10',
    validUntil: '2026-09-30',
    confirmationDetails: 'Swissotel Makkah Reservation # SW-98421 (Check-in: 15/09/2026, Check-out: 22/09/2026 - 7 Nights, Haram View Double Room)',
    serviceSummary: 'Swissotel Al Maqam Makkah Clock Tower - 7 Nights luxury stay with daily buffet breakfast included for 2 adults.',
    supplierDetails: 'Swissotel Al Maqam Makkah Reservations (+966 12 571 7333)',
    emergencyContact: 'Hotel Desk: +966 12 571 7333 / Safir Ground Desk: +966 54 889 1234',
    termsAndConditions: 'Present original passport and this hotel voucher at reception. Check-in starts at 16:00.',
    status: 'Active',
    createdAt: '2026-08-10'
  }
];

const initialSalarySlips: SalarySlip[] = [
  {
    id: 'slip-1',
    slipNumber: 'SLIP-2026-07-01',
    staffId: 'stf-4',
    staffName: 'Fatima Zahra',
    designation: 'Senior Travel Consultant',
    department: 'Ticketing & Umrah',
    month: 'July',
    year: 2026,
    basicSalary: 85000,
    houseRentAllowance: 25000,
    medicalAllowance: 8500,
    transportAllowance: 10000,
    bonusAllowance: 15000,
    otherAllowance: 0,
    totalAllowances: 58500,
    incomeTaxDeduction: 4500,
    absenceDeduction: 0,
    loanDeduction: 0,
    otherDeduction: 0,
    totalDeductions: 4500,
    netSalary: 139000,
    paymentMethod: 'Bank Transfer',
    paymentDate: '2026-08-01',
    bankAccountId: 'cba-1',
    status: 'Paid',
    notes: 'Includes Umrah group sales target incentive of PKR 15,000.',
    generatedBy: 'Asad Ali',
    createdAt: '2026-08-01'
  },
  {
    id: 'slip-2',
    slipNumber: 'SLIP-2026-07-02',
    staffId: 'stf-2',
    staffName: 'Muhammad Usman',
    designation: 'Operations Manager',
    department: 'Operations',
    month: 'July',
    year: 2026,
    basicSalary: 140000,
    houseRentAllowance: 40000,
    medicalAllowance: 14000,
    transportAllowance: 15000,
    bonusAllowance: 20000,
    otherAllowance: 0,
    totalAllowances: 89000,
    incomeTaxDeduction: 12000,
    absenceDeduction: 0,
    loanDeduction: 0,
    otherDeduction: 0,
    totalDeductions: 12000,
    netSalary: 217000,
    paymentMethod: 'Bank Transfer',
    paymentDate: '2026-08-01',
    bankAccountId: 'cba-1',
    status: 'Paid',
    notes: 'Monthly salary and operational bonus.',
    generatedBy: 'Asad Ali',
    createdAt: '2026-08-01'
  }
];

const initialRecoveryFollowUps: PaymentRecoveryItem[] = [
  {
    id: 'recov-1',
    customerId: 'cust-1',
    customerName: 'Haji Abdul Rashid',
    customerPhone: '0300-8421901',
    customerWhatsapp: '923008421901',
    bookingId: 'bk-1',
    bookingNumber: 'BK-2026-0041',
    serviceType: 'Umrah',
    totalAmount: 930000,
    paidAmount: 780000,
    remainingAmount: 150000,
    dueDate: '2026-09-01',
    followUpStatus: 'Promised',
    lastContactDate: '2026-08-14',
    nextFollowUpDate: '2026-08-25',
    assignedStaff: 'Fatima Zahra',
    notes: 'Customer promised to pay remaining PKR 150,000 on 25th August when receiving original passports with visas.'
  },
  {
    id: 'recov-2',
    customerId: 'cust-3',
    customerName: 'Dr. Zainab Malik',
    customerPhone: '0333-5129844',
    customerWhatsapp: '923335129844',
    bookingId: 'bk-3',
    bookingNumber: 'BK-2026-0043',
    serviceType: 'Tour Package',
    totalAmount: 490000,
    paidAmount: 410000,
    remainingAmount: 80000,
    dueDate: '2026-09-10',
    followUpStatus: 'Contacted',
    lastContactDate: '2026-08-12',
    nextFollowUpDate: '2026-08-20',
    assignedStaff: 'Muhammad Usman',
    notes: 'Contacted via WhatsApp. Dr. Zainab will clear the PKR 80,000 balance via JazzCash by 20th August.'
  },
  {
    id: 'recov-3',
    customerId: 'cust-4',
    customerName: 'Chaudhary Nisar Ahmed',
    customerPhone: '0302-7788990',
    customerWhatsapp: '923027788990',
    bookingId: 'bk-4',
    bookingNumber: 'BK-2026-0044',
    serviceType: 'Hajj',
    totalAmount: 3200000,
    paidAmount: 2600000,
    remainingAmount: 600000,
    dueDate: '2026-11-01',
    followUpStatus: 'Pending',
    nextFollowUpDate: '2026-09-01',
    assignedStaff: 'Tariq Mahmood',
    notes: 'Hajj installment schedule: 2nd installment of PKR 600,000 due by 1st November.'
  },
  {
    id: 'recov-4',
    customerId: 'cust-5',
    customerName: 'Syed Ali Raza',
    customerPhone: '0345-9012345',
    customerWhatsapp: '923459012345',
    bookingId: 'bk-5',
    bookingNumber: 'BK-2026-0045',
    serviceType: 'Visa',
    totalAmount: 65000,
    paidAmount: 30000,
    remainingAmount: 35000,
    dueDate: '2026-08-20',
    followUpStatus: 'Contacted',
    lastContactDate: '2026-08-15',
    nextFollowUpDate: '2026-08-19',
    assignedStaff: 'Fatima Zahra',
    notes: 'Balance PKR 35,000 payable upon visa approval.'
  }
];

const initialNotifications: NotificationItem[] = [
  {
    id: 'notif-1',
    type: 'Visa Alert',
    title: 'Saudi Tourist Visa in Processing',
    message: 'Syed Ali Raza (Passport PK8472918) visa application submitted to embassy.',
    date: '2026-08-15 11:30',
    isRead: false,
    relatedEntityId: 'bk-5',
    relatedEntityType: 'visa',
    priority: 'High'
  },
  {
    id: 'notif-2',
    type: 'Upcoming Travel',
    title: 'Flight Departure in 9 Days',
    message: 'Muhammad Kashif PIA flight PK-213 to Dubai on 25/08/2026.',
    date: '2026-08-16 09:00',
    isRead: false,
    relatedEntityId: 'bk-2',
    relatedEntityType: 'booking',
    priority: 'Medium'
  },
  {
    id: 'notif-3',
    type: 'Payment Due',
    title: 'Payment Follow-up Due',
    message: 'Haji Abdul Rashid PKR 150,000 follow-up scheduled for 25/08/2026.',
    date: '2026-08-14 16:00',
    isRead: true,
    relatedEntityId: 'cust-1',
    relatedEntityType: 'payment',
    priority: 'Medium'
  },
  {
    id: 'notif-4',
    type: 'Passport Expiry',
    title: 'Passport Expiry Reminder',
    message: '3 customer passports have validity less than 12 months. Review before visa submission.',
    date: '2026-08-13 10:00',
    isRead: true,
    priority: 'Low'
  }
];

const initialTasks: StaffTask[] = [
  {
    id: 'task-1',
    title: 'Collect Umrah Visa stamped passports from Gerrys / Embassy',
    description: 'Passports for Haji Abdul Rashid group departing 15th September.',
    assignedTo: 'Bilal Ahmed',
    assignedBy: 'Muhammad Usman',
    dueDate: '2026-08-22',
    priority: 'High',
    status: 'In Progress',
    createdAt: '2026-08-14'
  },
  {
    id: 'task-2',
    title: 'Finalize Swissotel Makkah room allocation list',
    description: 'Double room requests for September 14-day group.',
    assignedTo: 'Fatima Zahra',
    assignedBy: 'Tariq Mahmood',
    dueDate: '2026-08-25',
    priority: 'High',
    status: 'Pending',
    createdAt: '2026-08-15'
  },
  {
    id: 'task-3',
    title: 'Reconcile Meezan Bank & HBL accounts for July',
    description: 'Check bank transfer references and BSP ticket deductions.',
    assignedTo: 'Asad Ali',
    assignedBy: 'Tariq Mahmood',
    dueDate: '2026-08-20',
    priority: 'Medium',
    status: 'Completed',
    createdAt: '2026-08-05'
  }
];

let dbMemory: DatabaseSchema | null = null;

export function loadDatabase(): DatabaseSchema {
  if (dbMemory) {
    return dbMemory;
  }

  if (fs.existsSync(DB_FILE)) {
    try {
      const data = fs.readFileSync(DB_FILE, 'utf-8');
      dbMemory = JSON.parse(data);
      let changed = false;

      if (dbMemory && dbMemory.settings && !dbMemory.settings.branding) {
        dbMemory.settings.branding = { ...defaultBranding };
        changed = true;
      }

      // Ensure customer portal access credentials
      if (dbMemory && dbMemory.customers) {
        dbMemory.customers.forEach((c) => {
          if (!c.password) { c.password = 'customer123'; changed = true; }
          if (!c.portalPin) { c.portalPin = '1234'; changed = true; }
          if (c.portalAccessEnabled === undefined) { c.portalAccessEnabled = true; changed = true; }
        });
      }

      // Ensure initial vouchers exist if missing
      if (dbMemory && (!dbMemory.vouchers || dbMemory.vouchers.length < initialVouchers.length)) {
        const existingIds = new Set((dbMemory.vouchers || []).map((v) => v.id));
        const missing = initialVouchers.filter((v) => !existingIds.has(v.id));
        dbMemory.vouchers = [...(dbMemory.vouchers || []), ...missing];
        changed = true;
      }

      // Ensure initial invoices exist if missing
      if (dbMemory && (!dbMemory.invoices || dbMemory.invoices.length < initialInvoices.length)) {
        const existingIds = new Set((dbMemory.invoices || []).map((i) => i.id));
        const missing = initialInvoices.filter((i) => !existingIds.has(i.id));
        dbMemory.invoices = [...(dbMemory.invoices || []), ...missing];
        changed = true;
      }

      // Ensure initial receipts exist if missing
      if (dbMemory && (!dbMemory.receipts || dbMemory.receipts.length < initialReceipts.length)) {
        const existingIds = new Set((dbMemory.receipts || []).map((r) => r.id));
        const missing = initialReceipts.filter((r) => !existingIds.has(r.id));
        dbMemory.receipts = [...(dbMemory.receipts || []), ...missing];
        changed = true;
      }

      // Ensure initial customer documents exist if missing
      if (dbMemory && (!dbMemory.customerDocuments || dbMemory.customerDocuments.length < initialCustomerDocuments.length)) {
        const existingIds = new Set((dbMemory.customerDocuments || []).map((d) => d.id));
        const missing = initialCustomerDocuments.filter((d) => !existingIds.has(d.id));
        dbMemory.customerDocuments = [...(dbMemory.customerDocuments || []), ...missing];
        changed = true;
      }

      if (changed) {
        saveDatabase(dbMemory!);
      }
      return dbMemory!;
    } catch (e) {
      console.error('Error reading DB_FILE, falling back to seed data', e);
    }
  }

  dbMemory = {
    users: initialUsers,
    customers: initialCustomers,
    customerBankAccounts: initialCustomerBankAccounts,
    customerDocuments: initialCustomerDocuments,
    bookings: initialBookings,
    tourPackages: initialTourPackages,
    payments: initialPayments,
    companyBankAccounts: initialCompanyBankAccounts,
    expenses: initialExpenses,
    invoices: initialInvoices,
    receipts: initialReceipts,
    vouchers: initialVouchers,
    salarySlips: initialSalarySlips,
    staff: initialStaff,
    suppliers: initialSuppliers,
    recoveryFollowUps: initialRecoveryFollowUps,
    notifications: initialNotifications,
    tasks: initialTasks,
    settings: initialSettings
  };

  saveDatabase(dbMemory);
  return dbMemory;
}

export function saveDatabase(data: DatabaseSchema): void {
  try {
    dbMemory = data;
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error('Failed to save CRM database to disk:', error);
  }
}

export function getDb(): DatabaseSchema {
  return loadDatabase();
}
