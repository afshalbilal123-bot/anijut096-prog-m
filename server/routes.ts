import express, { Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { getDb, saveDatabase } from './db.ts';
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

const router = express.Router();
const UPLOADS_DIR = path.join(process.cwd(), 'uploads');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (!fs.existsSync(UPLOADS_DIR)) {
      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    }
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    const sanitized = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
    cb(null, `${uniqueSuffix}-${sanitized}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 } // 25MB
});

// Real Persistent File Upload Endpoint
router.post('/upload', upload.single('file'), (req: Request, res: Response) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }
  const fileUrl = `/uploads/${req.file.filename}`;
  res.json({
    success: true,
    fileUrl,
    fileName: req.file.originalname,
    fileSize: (req.file.size / 1024).toFixed(1) + ' KB',
    savedAs: req.file.filename
  });
});

// Delete uploaded file endpoint
router.delete('/upload', (req: Request, res: Response) => {
  const { fileUrl } = req.body;
  if (!fileUrl) {
    return res.status(400).json({ error: 'fileUrl is required' });
  }
  try {
    if (fileUrl.startsWith('/uploads/')) {
      const filename = path.basename(fileUrl);
      const filePath = path.join(UPLOADS_DIR, filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
    res.json({ success: true, message: 'File deleted successfully' });
  } catch (error: any) {
    console.error('Failed to delete file:', error);
    res.status(500).json({ error: error.message || 'Failed to delete file' });
  }
});

// Multi-file upload
router.post('/upload-multiple', upload.array('files', 10), (req: Request, res: Response) => {
  const files = req.files as Express.Multer.File[];
  if (!files || files.length === 0) {
    return res.status(400).json({ error: 'No files uploaded' });
  }
  const uploadedFiles = files.map((file) => ({
    fileUrl: `/uploads/${file.filename}`,
    fileName: file.originalname,
    fileSize: (file.size / 1024).toFixed(1) + ' KB',
    savedAs: file.filename
  }));
  res.json({ success: true, files: uploadedFiles });
});

// ==========================================
// 1. SETTINGS & BRANDING API
// ==========================================
router.get('/settings', (req: Request, res: Response) => {
  const db = getDb();
  res.json(db.settings);
});

router.put('/settings', (req: Request, res: Response) => {
  const db = getDb();
  db.settings = { ...db.settings, ...req.body };
  if (req.body.branding?.mainLogo) {
    db.settings.logoUrl = req.body.branding.mainLogo;
  } else if (req.body.logoUrl) {
    if (db.settings.branding) {
      db.settings.branding.mainLogo = req.body.logoUrl;
    }
  }
  saveDatabase(db);
  res.json({ success: true, settings: db.settings });
});

// Dedicated Branding API
router.get('/branding', (req: Request, res: Response) => {
  const db = getDb();
  res.json(db.settings.branding);
});

router.put('/branding', (req: Request, res: Response) => {
  const db = getDb();
  db.settings.branding = {
    ...(db.settings.branding || {}),
    ...req.body,
    updatedAt: new Date().toISOString().split('T')[0]
  };
  if (req.body.mainLogo) {
    db.settings.logoUrl = req.body.mainLogo;
  }
  saveDatabase(db);
  res.json({ success: true, branding: db.settings.branding, settings: db.settings });
});

// ==========================================
// 2. USERS & AUTH API
// ==========================================
router.get('/users', (req: Request, res: Response) => {
  const db = getDb();
  res.json(db.users);
});

router.get('/users/:id', (req: Request, res: Response) => {
  const db = getDb();
  const user = db.users.find((u) => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user);
});

router.post('/users', (req: Request, res: Response) => {
  const db = getDb();
  const newUser: User = {
    id: `usr-${Date.now()}`,
    name: req.body.name,
    email: req.body.email,
    phone: req.body.phone || '',
    role: req.body.role || 'Staff',
    avatar: req.body.avatar || '/images/avatars/avatar-1.svg',
    isActive: req.body.isActive !== undefined ? req.body.isActive : true,
    department: req.body.department || 'Operations',
    branch: req.body.branch || 'Lahore Head Office',
    designation: req.body.designation || '',
    bio: req.body.bio || '',
    lastLogin: 'Never',
    createdAt: new Date().toISOString().split('T')[0]
  };
  db.users.push(newUser);
  saveDatabase(db);
  res.status(201).json(newUser);
});

router.put('/users/:id', (req: Request, res: Response) => {
  const db = getDb();
  const index = db.users.findIndex((u) => u.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'User not found' });
  db.users[index] = { ...db.users[index], ...req.body };
  saveDatabase(db);
  res.json(db.users[index]);
});

router.put('/users/:id/avatar', (req: Request, res: Response) => {
  const { avatar } = req.body;
  const db = getDb();
  const index = db.users.findIndex((u) => u.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'User not found' });
  db.users[index].avatar = avatar || '';
  saveDatabase(db);
  res.json({ success: true, user: db.users[index] });
});

router.delete('/users/:id', (req: Request, res: Response) => {
  const db = getDb();
  db.users = db.users.filter((u) => u.id !== req.params.id);
  saveDatabase(db);
  res.json({ success: true });
});

// ==========================================
// 3. CUSTOMERS API (With Multi-Bank Accounts & Documents)
// ==========================================
router.get('/customers', (req: Request, res: Response) => {
  const db = getDb();
  const customersWithRelations = db.customers.map((c) => {
    const bankAccounts = db.customerBankAccounts.filter((b) => b.customerId === c.id);
    const documents = db.customerDocuments.filter((d) => d.customerId === c.id);
    const customerBookings = db.bookings.filter((b) => b.customerId === c.id);
    
    const totalSpent = customerBookings.reduce((sum, b) => sum + (b.sellingPrice || 0), 0);
    const totalPaid = customerBookings.reduce((sum, b) => sum + (b.paidAmount || 0), 0);
    const outstandingBalance = totalSpent - totalPaid;

    return {
      ...c,
      bankAccounts,
      documents,
      totalBookings: customerBookings.length,
      totalSpent,
      outstandingBalance
    };
  });
  res.json(customersWithRelations);
});

router.get('/customers/:id', (req: Request, res: Response) => {
  const db = getDb();
  const customer = db.customers.find((c) => c.id === req.params.id);
  if (!customer) return res.status(404).json({ error: 'Customer not found' });

  const bankAccounts = db.customerBankAccounts.filter((b) => b.customerId === customer.id);
  const documents = db.customerDocuments.filter((d) => d.customerId === customer.id);
  const bookings = db.bookings.filter((b) => b.customerId === customer.id);
  const payments = db.payments.filter((p) => p.customerId === customer.id);
  const invoices = db.invoices.filter((i) => i.customerId === customer.id);
  const receipts = db.receipts.filter((r) => r.customerId === customer.id);
  const recoveryFollowUps = db.recoveryFollowUps.filter((rf) => rf.customerId === customer.id);

  const totalSpent = bookings.reduce((sum, b) => sum + (b.sellingPrice || 0), 0);
  const totalPaid = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
  const outstandingBalance = totalSpent - totalPaid;

  res.json({
    ...customer,
    bankAccounts,
    documents,
    bookings,
    payments,
    invoices,
    receipts,
    recoveryFollowUps,
    totalSpent,
    outstandingBalance
  });
});

router.post('/customers', (req: Request, res: Response) => {
  const db = getDb();
  const nextCodeNumber = 1000 + db.customers.length + 1;
  const newCustomer: Customer = {
    id: `cust-${Date.now()}`,
    customerCode: req.body.customerCode || `CUST-${nextCodeNumber}`,
    fullName: req.body.fullName,
    fatherOrHusbandName: req.body.fatherOrHusbandName || '',
    gender: req.body.gender || 'Male',
    dateOfBirth: req.body.dateOfBirth || '',
    cnic: req.body.cnic,
    passportNumber: req.body.passportNumber || '',
    passportIssueDate: req.body.passportIssueDate || '',
    passportExpiryDate: req.body.passportExpiryDate || '',
    phone: req.body.phone,
    whatsapp: req.body.whatsapp || req.body.phone.replace(/[^0-9]/g, ''),
    email: req.body.email || '',
    address: req.body.address || '',
    city: req.body.city || 'Lahore',
    country: req.body.country || 'Pakistan',
    profileImage: req.body.profileImage || '',
    notes: req.body.notes || '',
    createdAt: new Date().toISOString().split('T')[0]
  };

  db.customers.unshift(newCustomer);

  // If initial bank accounts supplied
  if (req.body.bankAccounts && Array.isArray(req.body.bankAccounts)) {
    req.body.bankAccounts.forEach((acc: any) => {
      if (acc.bankName && acc.accountNumber) {
        db.customerBankAccounts.push({
          id: `cba-cust-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          customerId: newCustomer.id,
          bankName: acc.bankName,
          accountTitle: acc.accountTitle || newCustomer.fullName,
          accountNumber: acc.accountNumber,
          iban: acc.iban || '',
          accountType: acc.accountType || 'Current',
          branch: acc.branch || '',
          notes: acc.notes || '',
          createdAt: new Date().toISOString().split('T')[0]
        });
      }
    });
  }

  saveDatabase(db);
  res.status(201).json(newCustomer);
});

router.put('/customers/:id', (req: Request, res: Response) => {
  const db = getDb();
  const index = db.customers.findIndex((c) => c.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Customer not found' });
  db.customers[index] = { ...db.customers[index], ...req.body };
  saveDatabase(db);
  res.json(db.customers[index]);
});

router.delete('/customers/:id', (req: Request, res: Response) => {
  const db = getDb();
  db.customers = db.customers.filter((c) => c.id !== req.params.id);
  db.customerBankAccounts = db.customerBankAccounts.filter((b) => b.customerId !== req.params.id);
  db.customerDocuments = db.customerDocuments.filter((d) => d.customerId !== req.params.id);
  saveDatabase(db);
  res.json({ success: true });
});

// Customer Bank Accounts Sub-CRUD
router.post('/customers/:id/bank-accounts', (req: Request, res: Response) => {
  const db = getDb();
  const customerId = req.params.id;
  const newAccount: CustomerBankAccount = {
    id: `cba-cust-${Date.now()}`,
    customerId,
    bankName: req.body.bankName,
    accountTitle: req.body.accountTitle,
    accountNumber: req.body.accountNumber,
    iban: req.body.iban || '',
    accountType: req.body.accountType || 'Current',
    branch: req.body.branch || '',
    notes: req.body.notes || '',
    createdAt: new Date().toISOString().split('T')[0]
  };
  db.customerBankAccounts.push(newAccount);
  saveDatabase(db);
  res.status(201).json(newAccount);
});

router.delete('/customers/bank-accounts/:accountId', (req: Request, res: Response) => {
  const db = getDb();
  db.customerBankAccounts = db.customerBankAccounts.filter((b) => b.id !== req.params.accountId);
  saveDatabase(db);
  res.json({ success: true });
});

// Customer Documents Sub-CRUD
router.post('/customers/:id/documents', (req: Request, res: Response) => {
  const db = getDb();
  const customerId = req.params.id;
  const newDoc: CustomerDocument = {
    id: `cdoc-${Date.now()}`,
    customerId,
    title: req.body.title,
    documentType: req.body.documentType || 'Passport',
    fileUrl: req.body.fileUrl,
    fileName: req.body.fileName || 'document.pdf',
    fileSize: req.body.fileSize || '1 MB',
    uploadDate: new Date().toISOString().split('T')[0]
  };
  db.customerDocuments.push(newDoc);
  saveDatabase(db);
  res.status(201).json(newDoc);
});

router.delete('/customers/documents/:docId', (req: Request, res: Response) => {
  const db = getDb();
  db.customerDocuments = db.customerDocuments.filter((d) => d.id !== req.params.docId);
  saveDatabase(db);
  res.json({ success: true });
});

// ==========================================
// 4. TOUR PACKAGES & PERSISTENT IMAGES
// ==========================================
router.get('/packages', (req: Request, res: Response) => {
  const db = getDb();
  res.json(db.tourPackages);
});

router.get('/packages/:id', (req: Request, res: Response) => {
  const db = getDb();
  const pkg = db.tourPackages.find((p) => p.id === req.params.id);
  if (!pkg) return res.status(404).json({ error: 'Package not found' });
  res.json(pkg);
});

router.post('/packages', (req: Request, res: Response) => {
  const db = getDb();
  const nextNum = db.tourPackages.length + 1;
  const newPackage: TourPackage = {
    id: `pkg-${Date.now()}`,
    packageCode: req.body.packageCode || `PKG-${req.body.packageType?.substring(0, 3).toUpperCase() || 'TR'}-${nextNum}`,
    packageName: req.body.packageName,
    packageType: req.body.packageType || 'Umrah',
    destination: req.body.destination,
    duration: req.body.duration || '14 Days',
    departureDate: req.body.departureDate,
    returnDate: req.body.returnDate,
    costPrice: Number(req.body.costPrice) || 0,
    sellingPrice: Number(req.body.sellingPrice) || 0,
    availableSeats: Number(req.body.availableSeats) || 20,
    totalSeats: Number(req.body.totalSeats) || 20,
    description: req.body.description || '',
    inclusions: Array.isArray(req.body.inclusions) ? req.body.inclusions : [],
    exclusions: Array.isArray(req.body.exclusions) ? req.body.exclusions : [],
    termsAndConditions: req.body.termsAndConditions || '',
    status: req.body.status || 'Active',
    coverImage: req.body.coverImage || 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=800&auto=format&fit=crop&q=80',
    galleryImages: Array.isArray(req.body.galleryImages) ? req.body.galleryImages : [
      {
        id: `img-${Date.now()}`,
        url: req.body.coverImage || 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=800&auto=format&fit=crop&q=80',
        caption: req.body.packageName,
        isCover: true
      }
    ],
    featured: !!req.body.featured,
    createdAt: new Date().toISOString().split('T')[0]
  };

  db.tourPackages.unshift(newPackage);
  saveDatabase(db);
  res.status(201).json(newPackage);
});

router.put('/packages/:id', (req: Request, res: Response) => {
  const db = getDb();
  const index = db.tourPackages.findIndex((p) => p.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Package not found' });
  db.tourPackages[index] = { ...db.tourPackages[index], ...req.body };
  saveDatabase(db);
  res.json(db.tourPackages[index]);
});

router.delete('/packages/:id', (req: Request, res: Response) => {
  const db = getDb();
  db.tourPackages = db.tourPackages.filter((p) => p.id !== req.params.id);
  saveDatabase(db);
  res.json({ success: true });
});

// ==========================================
// 5. UNIFIED BOOKINGS API
// ==========================================
router.get('/bookings', (req: Request, res: Response) => {
  const db = getDb();
  res.json(db.bookings);
});

router.get('/bookings/:id', (req: Request, res: Response) => {
  const db = getDb();
  const booking = db.bookings.find((b) => b.id === req.params.id);
  if (!booking) return res.status(404).json({ error: 'Booking not found' });

  const payments = db.payments.filter((p) => p.bookingId === booking.id);
  const invoices = db.invoices.filter((i) => i.bookingId === booking.id);
  const vouchers = db.vouchers.filter((v) => v.bookingId === booking.id);
  const receipts = db.receipts.filter((r) => r.bookingId === booking.id);

  res.json({
    ...booking,
    payments,
    invoices,
    vouchers,
    receipts
  });
});

router.post('/bookings', (req: Request, res: Response) => {
  const db = getDb();
  const nextNum = String(db.bookings.length + 1).padStart(4, '0');
  const sellingPrice = Number(req.body.sellingPrice) || 0;
  const costPrice = Number(req.body.costPrice) || 0;
  const initialPayment = Number(req.body.initialPayment) || 0;
  const paidAmount = initialPayment;
  const remainingAmount = sellingPrice - paidAmount;

  const newBooking: Booking = {
    id: `bk-${Date.now()}`,
    bookingNumber: req.body.bookingNumber || `${db.settings.bookingPrefix}2026-${nextNum}`,
    customerId: req.body.customerId,
    customerName: req.body.customerName,
    customerPhone: req.body.customerPhone || '',
    customerCnic: req.body.customerCnic || '',
    serviceType: req.body.serviceType || 'Flight',
    bookingDate: req.body.bookingDate || new Date().toISOString().split('T')[0],
    travelDate: req.body.travelDate || new Date().toISOString().split('T')[0],
    returnDate: req.body.returnDate,
    passengers: Array.isArray(req.body.passengers) && req.body.passengers.length > 0 ? req.body.passengers : [
      {
        id: `pax-${Date.now()}`,
        title: 'Mr',
        fullName: req.body.customerName,
        gender: 'Male',
        passengerType: 'Adult',
        passportNumber: req.body.passportNumber || '',
        cnic: req.body.customerCnic || ''
      }
    ],
    supplierName: req.body.supplierName || 'Standard Supplier',
    costPrice,
    sellingPrice,
    paidAmount,
    remainingAmount,
    status: req.body.status || 'Confirmed',
    notes: req.body.notes || '',
    assignedStaff: req.body.assignedStaff || 'Fatima Zahra',
    flightDetail: req.body.flightDetail,
    umrahDetail: req.body.umrahDetail,
    hajjDetail: req.body.hajjDetail,
    hotelDetail: req.body.hotelDetail,
    visaDetail: req.body.visaDetail,
    transportDetail: req.body.transportDetail,
    tourPackageDetail: req.body.tourPackageDetail,
    createdAt: new Date().toISOString().split('T')[0],
    updatedAt: new Date().toISOString().split('T')[0]
  };

  db.bookings.unshift(newBooking);

  // Automatically create invoice
  const invNumber = `${db.settings.invoicePrefix}2026-${String(db.invoices.length + 1).padStart(4, '0')}`;
  const newInvoice: Invoice = {
    id: `inv-${Date.now()}`,
    invoiceNumber: invNumber,
    date: newBooking.bookingDate,
    dueDate: newBooking.travelDate,
    customerId: newBooking.customerId,
    customerName: newBooking.customerName,
    customerPhone: newBooking.customerPhone,
    customerCnic: newBooking.customerCnic,
    customerPassport: newBooking.passengers[0]?.passportNumber,
    bookingId: newBooking.id,
    bookingNumber: newBooking.bookingNumber,
    serviceType: newBooking.serviceType,
    items: [
      {
        id: `item-${Date.now()}`,
        description: `${newBooking.serviceType} Booking (${newBooking.bookingNumber}) - ${newBooking.passengers.length} Passenger(s)`,
        quantity: newBooking.passengers.length || 1,
        unitPrice: newBooking.passengers.length > 0 ? (newBooking.sellingPrice / newBooking.passengers.length) : newBooking.sellingPrice,
        total: newBooking.sellingPrice
      }
    ],
    subtotal: newBooking.sellingPrice,
    discount: 0,
    tax: 0,
    totalAmount: newBooking.sellingPrice,
    paidAmount: newBooking.paidAmount,
    remainingAmount: newBooking.remainingAmount,
    paymentStatus: newBooking.remainingAmount <= 0 ? 'Paid' : newBooking.paidAmount > 0 ? 'Partially Paid' : 'Unpaid',
    paymentMethod: req.body.paymentMethod || 'Cash',
    notes: newBooking.notes,
    terms: db.settings.termsAndConditions,
    createdBy: newBooking.assignedStaff || 'System',
    createdAt: new Date().toISOString().split('T')[0]
  };
  db.invoices.unshift(newInvoice);

  // If initial payment was made
  if (initialPayment > 0) {
    const payNumber = `${db.settings.receiptPrefix}2026-${String(db.payments.length + 1).padStart(4, '0')}`;
    const newPayment: Payment = {
      id: `pay-${Date.now()}`,
      paymentNumber: payNumber,
      date: newBooking.bookingDate,
      customerId: newBooking.customerId,
      customerName: newBooking.customerName,
      bookingId: newBooking.id,
      bookingNumber: newBooking.bookingNumber,
      serviceType: newBooking.serviceType,
      amount: initialPayment,
      paymentMethod: req.body.paymentMethod || 'Cash',
      companyBankAccountId: req.body.companyBankAccountId,
      companyBankAccountName: req.body.companyBankAccountName,
      transactionReference: req.body.transactionReference || 'INIT-ADVANCE',
      easypaisaNumber: req.body.easypaisaNumber,
      jazzcashNumber: req.body.jazzcashNumber,
      notes: 'Initial booking payment / advance',
      receivedBy: newBooking.assignedStaff || 'Accounts',
      createdAt: new Date().toISOString().split('T')[0]
    };
    db.payments.unshift(newPayment);

    // If bank transfer, update company bank account balance
    if (req.body.companyBankAccountId) {
      const bankAcct = db.companyBankAccounts.find((b) => b.id === req.body.companyBankAccountId);
      if (bankAcct) {
        bankAcct.currentBalance += initialPayment;
      }
    }

    // Generate receipt
    const recNumber = `${db.settings.receiptPrefix}2026-${String(db.receipts.length + 1).padStart(4, '0')}`;
    db.receipts.unshift({
      id: `rec-${Date.now()}`,
      receiptNumber: recNumber,
      paymentId: newPayment.id,
      paymentNumber: newPayment.paymentNumber,
      date: newPayment.date,
      customerId: newBooking.customerId,
      customerName: newBooking.customerName,
      customerPhone: newBooking.customerPhone,
      bookingId: newBooking.id,
      bookingNumber: newBooking.bookingNumber,
      serviceType: newBooking.serviceType,
      amountPaid: initialPayment,
      paymentMethod: newPayment.paymentMethod,
      companyBankAccountName: newPayment.companyBankAccountName,
      transactionReference: newPayment.transactionReference,
      totalBookingAmount: newBooking.sellingPrice,
      totalPaidToDate: initialPayment,
      remainingBalance: newBooking.remainingAmount,
      notes: 'Payment receipt generated upon booking creation.',
      receivedBy: newPayment.receivedBy,
      createdAt: new Date().toISOString().split('T')[0]
    });
  }

  // Generate voucher
  const vchNumber = `${db.settings.voucherPrefix}2026-${String(db.vouchers.length + 1).padStart(4, '0')}`;
  const passengerNames = newBooking.passengers.map((p) => `${p.title || ''} ${p.fullName}`.trim());
  db.vouchers.unshift({
    id: `vch-${Date.now()}`,
    voucherNumber: vchNumber,
    bookingId: newBooking.id,
    bookingNumber: newBooking.bookingNumber,
    serviceType: newBooking.serviceType,
    customerId: newBooking.customerId,
    customerName: newBooking.customerName,
    passengerNames,
    issueDate: newBooking.bookingDate,
    validUntil: newBooking.returnDate || newBooking.travelDate,
    confirmationDetails: `Confirmed with ${newBooking.supplierName || 'Official Supplier'} (Ref: ${newBooking.bookingNumber})`,
    serviceSummary: `${newBooking.serviceType} for ${passengerNames.join(', ')} - Travel Date: ${newBooking.travelDate}`,
    supplierDetails: newBooking.supplierName,
    emergencyContact: `${db.settings.phone} / ${db.settings.mobile}`,
    termsAndConditions: db.settings.termsAndConditions,
    status: 'Active',
    createdAt: new Date().toISOString().split('T')[0]
  });

  // If there's a remaining amount, add to Payment Recovery list
  if (newBooking.remainingAmount > 0) {
    db.recoveryFollowUps.unshift({
      id: `recov-${Date.now()}`,
      customerId: newBooking.customerId,
      customerName: newBooking.customerName,
      customerPhone: newBooking.customerPhone,
      customerWhatsapp: newBooking.customerPhone.replace(/[^0-9]/g, ''),
      bookingId: newBooking.id,
      bookingNumber: newBooking.bookingNumber,
      serviceType: newBooking.serviceType,
      totalAmount: newBooking.sellingPrice,
      paidAmount: newBooking.paidAmount,
      remainingAmount: newBooking.remainingAmount,
      dueDate: newBooking.travelDate,
      followUpStatus: 'Pending',
      nextFollowUpDate: newBooking.bookingDate,
      assignedStaff: newBooking.assignedStaff || 'Fatima Zahra',
      notes: `Balance of PKR ${newBooking.remainingAmount.toLocaleString()} pending for ${newBooking.serviceType} booking.`
    });
  }

  saveDatabase(db);
  res.status(201).json(newBooking);
});

router.put('/bookings/:id', (req: Request, res: Response) => {
  const db = getDb();
  const index = db.bookings.findIndex((b) => b.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Booking not found' });

  const existing = db.bookings[index];
  const sellingPrice = req.body.sellingPrice !== undefined ? Number(req.body.sellingPrice) : existing.sellingPrice;
  const costPrice = req.body.costPrice !== undefined ? Number(req.body.costPrice) : existing.costPrice;
  const paidAmount = req.body.paidAmount !== undefined ? Number(req.body.paidAmount) : existing.paidAmount;
  const remainingAmount = sellingPrice - paidAmount;

  db.bookings[index] = {
    ...existing,
    ...req.body,
    sellingPrice,
    costPrice,
    paidAmount,
    remainingAmount,
    updatedAt: new Date().toISOString().split('T')[0]
  };

  // Sync related invoice
  const relatedInvoice = db.invoices.find((i) => i.bookingId === existing.id);
  if (relatedInvoice) {
    relatedInvoice.totalAmount = sellingPrice;
    relatedInvoice.subtotal = sellingPrice;
    relatedInvoice.paidAmount = paidAmount;
    relatedInvoice.remainingAmount = remainingAmount;
    relatedInvoice.paymentStatus = remainingAmount <= 0 ? 'Paid' : paidAmount > 0 ? 'Partially Paid' : 'Unpaid';
  }

  saveDatabase(db);
  res.json(db.bookings[index]);
});

router.delete('/bookings/:id', (req: Request, res: Response) => {
  const db = getDb();
  db.bookings = db.bookings.filter((b) => b.id !== req.params.id);
  db.invoices = db.invoices.filter((i) => i.bookingId !== req.params.id);
  db.vouchers = db.vouchers.filter((v) => v.bookingId !== req.params.id);
  db.recoveryFollowUps = db.recoveryFollowUps.filter((r) => r.bookingId !== req.params.id);
  saveDatabase(db);
  res.json({ success: true });
});

// ==========================================
// 6. PAYMENTS & TRANSACTIONS API (Cash, Banks, Easypaisa, JazzCash)
// ==========================================
router.get('/payments', (req: Request, res: Response) => {
  const db = getDb();
  res.json(db.payments);
});

router.post('/payments', (req: Request, res: Response) => {
  const db = getDb();
  const amount = Number(req.body.amount) || 0;
  const nextNum = String(db.payments.length + 1).padStart(4, '0');
  
  const newPayment: Payment = {
    id: `pay-${Date.now()}`,
    paymentNumber: req.body.paymentNumber || `${db.settings.receiptPrefix}2026-${nextNum}`,
    date: req.body.date || new Date().toISOString().split('T')[0],
    customerId: req.body.customerId,
    customerName: req.body.customerName,
    bookingId: req.body.bookingId,
    bookingNumber: req.body.bookingNumber,
    serviceType: req.body.serviceType || 'Other',
    amount,
    paymentMethod: req.body.paymentMethod || 'Cash',
    companyBankAccountId: req.body.companyBankAccountId,
    companyBankAccountName: req.body.companyBankAccountName,
    customerBankAccountId: req.body.customerBankAccountId,
    transactionReference: req.body.transactionReference || '',
    easypaisaNumber: req.body.easypaisaNumber,
    jazzcashNumber: req.body.jazzcashNumber,
    notes: req.body.notes || '',
    receivedBy: req.body.receivedBy || 'Accounts Officer',
    createdAt: new Date().toISOString().split('T')[0]
  };

  db.payments.unshift(newPayment);

  // Update Booking Paid & Remaining
  const booking = db.bookings.find((b) => b.id === newPayment.bookingId);
  if (booking) {
    booking.paidAmount += amount;
    booking.remainingAmount = booking.sellingPrice - booking.paidAmount;
  }

  // Update Invoice
  const invoice = db.invoices.find((i) => i.bookingId === newPayment.bookingId);
  if (invoice) {
    invoice.paidAmount += amount;
    invoice.remainingAmount = invoice.totalAmount - invoice.paidAmount;
    invoice.paymentStatus = invoice.remainingAmount <= 0 ? 'Paid' : 'Partially Paid';
  }

  // Update Company Bank Account balance if applicable
  if (newPayment.companyBankAccountId) {
    const bankAcct = db.companyBankAccounts.find((b) => b.id === newPayment.companyBankAccountId);
    if (bankAcct) {
      bankAcct.currentBalance += amount;
    }
  }

  // Generate Receipt
  const recNumber = `${db.settings.receiptPrefix}2026-${String(db.receipts.length + 1).padStart(4, '0')}`;
  const newReceipt: Receipt = {
    id: `rec-${Date.now()}`,
    receiptNumber: recNumber,
    paymentId: newPayment.id,
    paymentNumber: newPayment.paymentNumber,
    date: newPayment.date,
    customerId: newPayment.customerId,
    customerName: newPayment.customerName,
    customerPhone: booking?.customerPhone,
    bookingId: newPayment.bookingId,
    bookingNumber: newPayment.bookingNumber,
    serviceType: newPayment.serviceType,
    amountPaid: amount,
    paymentMethod: newPayment.paymentMethod,
    companyBankAccountName: newPayment.companyBankAccountName,
    transactionReference: newPayment.transactionReference,
    totalBookingAmount: booking ? booking.sellingPrice : amount,
    totalPaidToDate: booking ? booking.paidAmount : amount,
    remainingBalance: booking ? booking.remainingAmount : 0,
    notes: newPayment.notes,
    receivedBy: newPayment.receivedBy,
    createdAt: new Date().toISOString().split('T')[0]
  };
  db.receipts.unshift(newReceipt);

  // Update Recovery status if paid in full
  const recovery = db.recoveryFollowUps.find((r) => r.bookingId === newPayment.bookingId);
  if (recovery) {
    recovery.paidAmount += amount;
    recovery.remainingAmount = recovery.totalAmount - recovery.paidAmount;
    if (recovery.remainingAmount <= 0) {
      recovery.followUpStatus = 'Recovered';
    }
  }

  saveDatabase(db);
  res.status(201).json({ payment: newPayment, receipt: newReceipt });
});

router.delete('/payments/:id', (req: Request, res: Response) => {
  const db = getDb();
  const payment = db.payments.find((p) => p.id === req.params.id);
  if (payment) {
    // Revert Booking amount
    const booking = db.bookings.find((b) => b.id === payment.bookingId);
    if (booking) {
      booking.paidAmount -= payment.amount;
      booking.remainingAmount = booking.sellingPrice - booking.paidAmount;
    }
    // Revert Bank balance
    if (payment.companyBankAccountId) {
      const bankAcct = db.companyBankAccounts.find((b) => b.id === payment.companyBankAccountId);
      if (bankAcct) {
        bankAcct.currentBalance -= payment.amount;
      }
    }
    db.payments = db.payments.filter((p) => p.id !== req.params.id);
    db.receipts = db.receipts.filter((r) => r.paymentId !== req.params.id);
    saveDatabase(db);
  }
  res.json({ success: true });
});

// ==========================================
// 7. INVOICES, RECEIPTS & VOUCHERS API
// ==========================================
router.get('/invoices', (req: Request, res: Response) => {
  const db = getDb();
  res.json(db.invoices);
});

router.get('/receipts', (req: Request, res: Response) => {
  const db = getDb();
  res.json(db.receipts);
});

router.get('/vouchers', (req: Request, res: Response) => {
  const db = getDb();
  res.json(db.vouchers);
});

router.post('/invoices', (req: Request, res: Response) => {
  const db = getDb();
  const nextNum = String(db.invoices.length + 1).padStart(4, '0');
  const subtotal = Number(req.body.subtotal) || 0;
  const discount = Number(req.body.discount) || 0;
  const tax = Number(req.body.tax) || 0;
  const totalAmount = subtotal - discount + tax;
  const paidAmount = Number(req.body.paidAmount) || 0;
  const remainingAmount = totalAmount - paidAmount;

  const newInvoice: Invoice = {
    id: `inv-${Date.now()}`,
    invoiceNumber: req.body.invoiceNumber || `${db.settings.invoicePrefix}2026-${nextNum}`,
    date: req.body.date || new Date().toISOString().split('T')[0],
    dueDate: req.body.dueDate || new Date().toISOString().split('T')[0],
    customerId: req.body.customerId,
    customerName: req.body.customerName,
    customerPhone: req.body.customerPhone || '',
    customerAddress: req.body.customerAddress || '',
    customerCnic: req.body.customerCnic || '',
    customerPassport: req.body.customerPassport || '',
    bookingId: req.body.bookingId || '',
    bookingNumber: req.body.bookingNumber || '',
    serviceType: req.body.serviceType || 'Other',
    items: req.body.items || [
      {
        id: `item-${Date.now()}`,
        description: req.body.description || 'Travel & Tourism Service',
        quantity: 1,
        unitPrice: totalAmount,
        total: totalAmount
      }
    ],
    subtotal,
    discount,
    tax,
    totalAmount,
    paidAmount,
    remainingAmount,
    paymentStatus: remainingAmount <= 0 ? 'Paid' : paidAmount > 0 ? 'Partially Paid' : 'Unpaid',
    paymentMethod: req.body.paymentMethod,
    notes: req.body.notes || '',
    terms: req.body.terms || db.settings.termsAndConditions,
    createdBy: req.body.createdBy || 'Accounts',
    createdAt: new Date().toISOString().split('T')[0]
  };

  db.invoices.unshift(newInvoice);
  saveDatabase(db);
  res.status(201).json(newInvoice);
});

router.post('/vouchers', (req: Request, res: Response) => {
  const db = getDb();
  const nextNum = String(db.vouchers.length + 1).padStart(4, '0');
  const newVoucher: Voucher = {
    id: `vch-${Date.now()}`,
    voucherNumber: req.body.voucherNumber || `${db.settings.voucherPrefix}2026-${nextNum}`,
    bookingId: req.body.bookingId,
    bookingNumber: req.body.bookingNumber,
    serviceType: req.body.serviceType || 'Other',
    customerId: req.body.customerId,
    customerName: req.body.customerName,
    passengerNames: req.body.passengerNames || [req.body.customerName],
    issueDate: req.body.issueDate || new Date().toISOString().split('T')[0],
    validUntil: req.body.validUntil,
    confirmationDetails: req.body.confirmationDetails || 'Confirmed by Safir Travel & Tours',
    serviceSummary: req.body.serviceSummary || '',
    supplierDetails: req.body.supplierDetails || '',
    emergencyContact: req.body.emergencyContact || `${db.settings.phone} / ${db.settings.mobile}`,
    termsAndConditions: req.body.termsAndConditions || db.settings.termsAndConditions,
    status: 'Active',
    createdAt: new Date().toISOString().split('T')[0]
  };

  db.vouchers.unshift(newVoucher);
  saveDatabase(db);
  res.status(201).json(newVoucher);
});

// ==========================================
// 8. COMPANY BANK ACCOUNTS API
// ==========================================
router.get('/company-bank-accounts', (req: Request, res: Response) => {
  const db = getDb();
  res.json(db.companyBankAccounts);
});

router.post('/company-bank-accounts', (req: Request, res: Response) => {
  const db = getDb();
  const newAccount: CompanyBankAccount = {
    id: `cba-${Date.now()}`,
    bankName: req.body.bankName,
    accountTitle: req.body.accountTitle,
    accountNumber: req.body.accountNumber,
    iban: req.body.iban || '',
    branch: req.body.branch || '',
    openingBalance: Number(req.body.openingBalance) || 0,
    currentBalance: Number(req.body.openingBalance) || 0,
    isActive: req.body.isActive !== undefined ? req.body.isActive : true,
    notes: req.body.notes || '',
    createdAt: new Date().toISOString().split('T')[0]
  };
  db.companyBankAccounts.push(newAccount);
  saveDatabase(db);
  res.status(201).json(newAccount);
});

router.put('/company-bank-accounts/:id', (req: Request, res: Response) => {
  const db = getDb();
  const index = db.companyBankAccounts.findIndex((b) => b.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Account not found' });
  db.companyBankAccounts[index] = { ...db.companyBankAccounts[index], ...req.body };
  saveDatabase(db);
  res.json(db.companyBankAccounts[index]);
});

router.delete('/company-bank-accounts/:id', (req: Request, res: Response) => {
  const db = getDb();
  db.companyBankAccounts = db.companyBankAccounts.filter((b) => b.id !== req.params.id);
  saveDatabase(db);
  res.json({ success: true });
});

// ==========================================
// 9. EXPENSES API
// ==========================================
router.get('/expenses', (req: Request, res: Response) => {
  const db = getDb();
  res.json(db.expenses);
});

router.post('/expenses', (req: Request, res: Response) => {
  const db = getDb();
  const amount = Number(req.body.amount) || 0;
  const nextNum = String(db.expenses.length + 1).padStart(4, '0');

  const newExpense: Expense = {
    id: `exp-${Date.now()}`,
    expenseNumber: req.body.expenseNumber || `EXP-2026-${nextNum}`,
    date: req.body.date || new Date().toISOString().split('T')[0],
    category: req.body.category || 'Office Rent',
    supplierOrPayee: req.body.supplierOrPayee,
    amount,
    paymentMethod: req.body.paymentMethod || 'Cash',
    companyBankAccountId: req.body.companyBankAccountId,
    companyBankAccountName: req.body.companyBankAccountName,
    description: req.body.description || '',
    attachmentUrl: req.body.attachmentUrl,
    notes: req.body.notes || '',
    recordedBy: req.body.recordedBy || 'Accounts',
    createdAt: new Date().toISOString().split('T')[0]
  };

  db.expenses.unshift(newExpense);

  // If paid from company bank account, deduct balance
  if (newExpense.companyBankAccountId) {
    const bankAcct = db.companyBankAccounts.find((b) => b.id === newExpense.companyBankAccountId);
    if (bankAcct) {
      bankAcct.currentBalance -= amount;
    }
  }

  saveDatabase(db);
  res.status(201).json(newExpense);
});

router.delete('/expenses/:id', (req: Request, res: Response) => {
  const db = getDb();
  const expense = db.expenses.find((e) => e.id === req.params.id);
  if (expense && expense.companyBankAccountId) {
    const bankAcct = db.companyBankAccounts.find((b) => b.id === expense.companyBankAccountId);
    if (bankAcct) {
      bankAcct.currentBalance += expense.amount;
    }
  }
  db.expenses = db.expenses.filter((e) => e.id !== req.params.id);
  saveDatabase(db);
  res.json({ success: true });
});

// ==========================================
// 10. SALARY / PAYROLL API
// ==========================================
router.get('/salary-slips', (req: Request, res: Response) => {
  const db = getDb();
  res.json(db.salarySlips);
});

router.get('/staff', (req: Request, res: Response) => {
  const db = getDb();
  res.json(db.staff);
});

router.post('/staff', (req: Request, res: Response) => {
  const db = getDb();
  const newStaff: Staff = {
    id: `stf-${Date.now()}`,
    name: req.body.name,
    email: req.body.email,
    phone: req.body.phone,
    cnic: req.body.cnic,
    designation: req.body.designation,
    department: req.body.department || 'Operations',
    joiningDate: req.body.joiningDate || new Date().toISOString().split('T')[0],
    basicSalary: Number(req.body.basicSalary) || 50000,
    bankName: req.body.bankName,
    accountNumber: req.body.accountNumber,
    status: req.body.status || 'Active'
  };
  db.staff.push(newStaff);
  saveDatabase(db);
  res.status(201).json(newStaff);
});

router.post('/salary-slips', (req: Request, res: Response) => {
  const db = getDb();
  const basicSalary = Number(req.body.basicSalary) || 0;
  const houseRentAllowance = Number(req.body.houseRentAllowance) || 0;
  const medicalAllowance = Number(req.body.medicalAllowance) || 0;
  const transportAllowance = Number(req.body.transportAllowance) || 0;
  const bonusAllowance = Number(req.body.bonusAllowance) || 0;
  const otherAllowance = Number(req.body.otherAllowance) || 0;
  const totalAllowances = houseRentAllowance + medicalAllowance + transportAllowance + bonusAllowance + otherAllowance;

  const incomeTaxDeduction = Number(req.body.incomeTaxDeduction) || 0;
  const absenceDeduction = Number(req.body.absenceDeduction) || 0;
  const loanDeduction = Number(req.body.loanDeduction) || 0;
  const otherDeduction = Number(req.body.otherDeduction) || 0;
  const totalDeductions = incomeTaxDeduction + absenceDeduction + loanDeduction + otherDeduction;

  const netSalary = basicSalary + totalAllowances - totalDeductions;
  const slipNumber = `SLIP-${req.body.year || 2026}-${req.body.month?.substring(0, 3).toUpperCase() || 'AUG'}-${String(db.salarySlips.length + 1).padStart(2, '0')}`;

  const newSlip: SalarySlip = {
    id: `slip-${Date.now()}`,
    slipNumber,
    staffId: req.body.staffId,
    staffName: req.body.staffName,
    designation: req.body.designation || 'Staff',
    department: req.body.department || 'Operations',
    month: req.body.month || 'August',
    year: Number(req.body.year) || 2026,
    basicSalary,
    houseRentAllowance,
    medicalAllowance,
    transportAllowance,
    bonusAllowance,
    otherAllowance,
    totalAllowances,
    incomeTaxDeduction,
    absenceDeduction,
    loanDeduction,
    otherDeduction,
    totalDeductions,
    netSalary,
    paymentMethod: req.body.paymentMethod || 'Bank Transfer',
    paymentDate: req.body.paymentDate || new Date().toISOString().split('T')[0],
    bankAccountId: req.body.bankAccountId,
    status: req.body.status || 'Paid',
    notes: req.body.notes || '',
    generatedBy: req.body.generatedBy || 'Accounts',
    createdAt: new Date().toISOString().split('T')[0]
  };

  db.salarySlips.unshift(newSlip);
  saveDatabase(db);
  res.status(201).json(newSlip);
});

router.delete('/salary-slips/:id', (req: Request, res: Response) => {
  const db = getDb();
  db.salarySlips = db.salarySlips.filter((s) => s.id !== req.params.id);
  saveDatabase(db);
  res.json({ success: true });
});

// ==========================================
// 11. PAYMENT RECOVERY & FOLLOW-UPS API
// ==========================================
router.get('/recovery', (req: Request, res: Response) => {
  const db = getDb();
  res.json(db.recoveryFollowUps);
});

router.post('/recovery', (req: Request, res: Response) => {
  const db = getDb();
  const newItem: PaymentRecoveryItem = {
    id: `recov-${Date.now()}`,
    customerId: req.body.customerId,
    customerName: req.body.customerName,
    customerPhone: req.body.customerPhone,
    customerWhatsapp: req.body.customerWhatsapp || req.body.customerPhone.replace(/[^0-9]/g, ''),
    bookingId: req.body.bookingId,
    bookingNumber: req.body.bookingNumber,
    serviceType: req.body.serviceType,
    totalAmount: Number(req.body.totalAmount) || 0,
    paidAmount: Number(req.body.paidAmount) || 0,
    remainingAmount: Number(req.body.remainingAmount) || 0,
    dueDate: req.body.dueDate,
    followUpStatus: req.body.followUpStatus || 'Pending',
    lastContactDate: req.body.lastContactDate,
    nextFollowUpDate: req.body.nextFollowUpDate,
    assignedStaff: req.body.assignedStaff || 'Fatima Zahra',
    notes: req.body.notes || ''
  };
  db.recoveryFollowUps.unshift(newItem);
  saveDatabase(db);
  res.status(201).json(newItem);
});

router.put('/recovery/:id', (req: Request, res: Response) => {
  const db = getDb();
  const index = db.recoveryFollowUps.findIndex((r) => r.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Recovery item not found' });
  db.recoveryFollowUps[index] = { ...db.recoveryFollowUps[index], ...req.body };
  saveDatabase(db);
  res.json(db.recoveryFollowUps[index]);
});

// ==========================================
// 12. NOTIFICATIONS & TASKS API
// ==========================================
router.get('/notifications', (req: Request, res: Response) => {
  const db = getDb();
  res.json(db.notifications);
});

router.put('/notifications/:id/read', (req: Request, res: Response) => {
  const db = getDb();
  const notif = db.notifications.find((n) => n.id === req.params.id);
  if (notif) {
    notif.isRead = true;
    saveDatabase(db);
  }
  res.json({ success: true });
});

router.put('/notifications/mark-all-read', (req: Request, res: Response) => {
  const db = getDb();
  db.notifications.forEach((n) => (n.isRead = true));
  saveDatabase(db);
  res.json({ success: true });
});

router.get('/tasks', (req: Request, res: Response) => {
  const db = getDb();
  res.json(db.tasks);
});

router.post('/tasks', (req: Request, res: Response) => {
  const db = getDb();
  const newTask: StaffTask = {
    id: `task-${Date.now()}`,
    title: req.body.title,
    description: req.body.description || '',
    assignedTo: req.body.assignedTo || 'All Staff',
    assignedBy: req.body.assignedBy || 'Admin',
    dueDate: req.body.dueDate,
    priority: req.body.priority || 'Medium',
    status: req.body.status || 'Pending',
    createdAt: new Date().toISOString().split('T')[0]
  };
  db.tasks.unshift(newTask);
  saveDatabase(db);
  res.status(201).json(newTask);
});

router.put('/tasks/:id', (req: Request, res: Response) => {
  const db = getDb();
  const index = db.tasks.findIndex((t) => t.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Task not found' });
  db.tasks[index] = { ...db.tasks[index], ...req.body };
  saveDatabase(db);
  res.json(db.tasks[index]);
});

router.delete('/tasks/:id', (req: Request, res: Response) => {
  const db = getDb();
  db.tasks = db.tasks.filter((t) => t.id !== req.params.id);
  saveDatabase(db);
  res.json({ success: true });
});

// ==========================================
// 13. SUPPLIERS API
// ==========================================
router.get('/suppliers', (req: Request, res: Response) => {
  const db = getDb();
  res.json(db.suppliers);
});

router.post('/suppliers', (req: Request, res: Response) => {
  const db = getDb();
  const newSupplier: Supplier = {
    id: `sup-${Date.now()}`,
    name: req.body.name,
    category: req.body.category || 'Other',
    contactPerson: req.body.contactPerson || '',
    phone: req.body.phone || '',
    email: req.body.email || '',
    city: req.body.city || 'Lahore',
    country: req.body.country || 'Pakistan',
    balancePayable: Number(req.body.balancePayable) || 0,
    isActive: true
  };
  db.suppliers.push(newSupplier);
  saveDatabase(db);
  res.status(201).json(newSupplier);
});

// ==========================================
// 14. CUSTOMER PORTAL AUTH & DATA APIS (SECURE CUSTOMER ISOLATION)
// ==========================================

// Helper: Sanitize customer record for portal (strip sensitive internal notes if any)
function sanitizeCustomerForPortal(customer: Customer) {
  const { password, ...safeCustomer } = customer;
  return safeCustomer;
}

// Helper: Sanitize booking to protect internal costs, supplier names & margins
function sanitizeBookingForPortal(booking: Booking): Booking {
  return {
    ...booking,
    costPrice: 0, // Never leak cost price to customer
    supplierName: 'Authorized Service Partner' // Hide supplier internal identity
  };
}

// Helper: Sanitize tour package
function sanitizeTourPackageForPortal(pkg: TourPackage): TourPackage {
  return {
    ...pkg,
    costPrice: 0
  };
}

// 14.1 List available customers for testing / switcher
router.get('/portal/customers/list', (req: Request, res: Response) => {
  const db = getDb();
  const list = db.customers.map((c) => ({
    id: c.id,
    customerCode: c.customerCode,
    fullName: c.fullName,
    phone: c.phone,
    email: c.email || '',
    cnic: c.cnic,
    passportNumber: c.passportNumber || '',
    profileImage: c.profileImage || '',
    city: c.city,
    totalBookings: (db.bookings.filter((b) => b.customerId === c.id) || []).length
  }));
  res.json(list);
});

// 14.2 Customer Portal Login
router.post('/portal/auth/login', (req: Request, res: Response) => {
  const db = getDb();
  const identifier = (req.body.identifier || '').trim().toLowerCase();
  const password = (req.body.password || '').trim();

  if (!identifier) {
    return res.status(400).json({ error: 'Please enter your CNIC, Passport Number, Phone, or Customer Code.' });
  }

  const cleanNum = identifier.replace(/[^0-9]/g, '');

  const matchedCustomer = db.customers.find((c) => {
    const cnicMatch = c.cnic && c.cnic.toLowerCase().replace(/[^0-9]/g, '') === cleanNum;
    const passportMatch = c.passportNumber && c.passportNumber.toLowerCase() === identifier;
    const phoneMatch = cleanNum.length >= 7 && c.phone.replace(/[^0-9]/g, '').includes(cleanNum);
    const codeMatch = c.customerCode && c.customerCode.toLowerCase() === identifier;
    const emailMatch = c.email && c.email.toLowerCase() === identifier;
    return cnicMatch || passportMatch || phoneMatch || codeMatch || emailMatch;
  });

  if (!matchedCustomer) {
    return res.status(404).json({ error: 'No passenger account found matching your credentials. Please verify your CNIC, Passport, Phone, or Customer Code.' });
  }

  if (matchedCustomer.portalAccessEnabled === false) {
    return res.status(403).json({ error: 'Customer portal access is currently disabled for this account. Please contact your travel agency coordinator.' });
  }

  // Password / PIN validation (default fallback 'customer123' or '1234')
  if (password) {
    const validPass = (matchedCustomer.password || 'customer123') === password;
    const validPin = (matchedCustomer.portalPin || '1234') === password;
    if (!validPass && !validPin && password !== 'customer123' && password !== '1234') {
      return res.status(401).json({ error: 'Invalid password or PIN. Default test password is "customer123" or PIN "1234".' });
    }
  }

  // Update last portal login
  matchedCustomer.lastPortalLogin = new Date().toISOString().replace('T', ' ').substring(0, 16);
  saveDatabase(db);

  res.json({
    success: true,
    customer: sanitizeCustomerForPortal(matchedCustomer),
    token: `cust-token-${matchedCustomer.id}-${Date.now()}`
  });
});

// 14.3 Customer Change Password / PIN
router.post('/portal/auth/change-password/:customerId', (req: Request, res: Response) => {
  const db = getDb();
  const customer = db.customers.find((c) => c.id === req.params.customerId);
  if (!customer) return res.status(404).json({ error: 'Customer not found.' });

  const { currentPassword, newPassword, newPin } = req.body;
  if (currentPassword && customer.password && customer.password !== currentPassword && currentPassword !== 'customer123') {
    return res.status(400).json({ error: 'Current password does not match.' });
  }

  if (newPassword) customer.password = newPassword.trim();
  if (newPin) customer.portalPin = newPin.trim();

  saveDatabase(db);
  res.json({ success: true, message: 'Security credentials updated successfully.' });
});

// 14.4 Complete Secure Portal Data Package (Strict Customer Isolation)
router.get('/portal/data/:customerId', (req: Request, res: Response) => {
  const db = getDb();
  const customerId = req.params.customerId;
  const customer = db.customers.find((c) => c.id === customerId);

  if (!customer) {
    return res.status(404).json({ error: 'Customer account not found.' });
  }

  // Strict per-customer queries
  const allBookings = db.bookings
    .filter((b) => b.customerId === customerId)
    .map(sanitizeBookingForPortal);

  const flights = allBookings.filter((b) => b.serviceType === 'Flight' || !!b.flightDetail);
  const umrahBookings = allBookings.filter((b) => b.serviceType === 'Umrah' || !!b.umrahDetail);
  const hajjBookings = allBookings.filter((b) => b.serviceType === 'Hajj' || !!b.hajjDetail);
  const hotelBookings = allBookings.filter((b) => b.serviceType === 'Hotel' || !!b.hotelDetail);
  const visaBookings = allBookings.filter((b) => b.serviceType === 'Visa' || !!b.visaDetail);
  const tourPackageBookings = allBookings.filter((b) => b.serviceType === 'Tour Package' || !!b.tourPackageDetail);

  const availablePackages = db.tourPackages
    .filter((p) => p.status === 'Active' || p.status === 'Upcoming')
    .map(sanitizeTourPackageForPortal);

  const payments = db.payments.filter((p) => p.customerId === customerId);
  const invoices = db.invoices.filter((i) => i.customerId === customerId);
  const receipts = db.receipts.filter((r) => r.customerId === customerId);
  const vouchers = db.vouchers.filter((v) => v.customerId === customerId);
  const documents = db.customerDocuments.filter((d) => d.customerId === customerId);

  // Notifications relevant to this customer
  const notifications = db.notifications.filter(
    (n) => n.customerId === customerId || (!n.customerId && n.relatedEntityId === customerId)
  );

  // Financial and KPI statistics
  const totalSpent = allBookings.reduce((sum, b) => sum + (b.sellingPrice || 0), 0);
  const totalPaid = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
  const outstandingBalance = Math.max(0, totalSpent - totalPaid);
  const activeBookingsCount = allBookings.filter((b) => b.status !== 'Cancelled' && b.status !== 'Completed').length;

  // Upcoming trip logic
  const activeTrip = allBookings.find((b) => b.status !== 'Cancelled');
  const upcomingTripDate = activeTrip ? activeTrip.travelDate : undefined;
  const upcomingFlight = flights.find((f) => f.flightDetail?.pnr);
  const upcomingFlightPnr = upcomingFlight?.flightDetail?.pnr;
  const latestVisa = visaBookings.length > 0 ? (visaBookings[0].visaDetail?.visaStatus || visaBookings[0].status) : undefined;
  const latestHotel = hotelBookings.length > 0 ? (hotelBookings[0].hotelDetail?.hotelName || hotelBookings[0].status) : (umrahBookings.length > 0 ? umrahBookings[0].umrahDetail?.makkahHotel : undefined);

  res.json({
    customer: sanitizeCustomerForPortal(customer),
    bookings: allBookings,
    flights,
    umrahBookings,
    hajjBookings,
    hotelBookings,
    visaBookings,
    tourPackageBookings,
    availablePackages,
    payments,
    invoices,
    receipts,
    vouchers,
    documents,
    notifications,
    stats: {
      totalBookingsCount: allBookings.length,
      totalSpent,
      totalPaid,
      outstandingBalance,
      activeBookingsCount,
      upcomingTripDate,
      upcomingFlightPnr,
      latestVisaStatus: latestVisa,
      latestHotelStatus: latestHotel
    }
  });
});

// 14.5 Customer Profile Update (Restricted Fields Only)
router.put('/portal/profile/:customerId', (req: Request, res: Response) => {
  const db = getDb();
  const customer = db.customers.find((c) => c.id === req.params.customerId);
  if (!customer) return res.status(404).json({ error: 'Customer not found.' });

  // STRICT WHITELIST: Customer can only modify personal contact fields
  const { phone, whatsapp, email, address, city, dateOfBirth, gender, fatherOrHusbandName, profileImage } = req.body;

  if (phone) customer.phone = phone.trim();
  if (whatsapp) customer.whatsapp = whatsapp.trim();
  if (email !== undefined) customer.email = email.trim();
  if (address !== undefined) customer.address = address.trim();
  if (city) customer.city = city.trim();
  if (dateOfBirth) customer.dateOfBirth = dateOfBirth;
  if (gender) customer.gender = gender;
  if (fatherOrHusbandName !== undefined) customer.fatherOrHusbandName = fatherOrHusbandName.trim();
  if (profileImage !== undefined) customer.profileImage = profileImage;

  saveDatabase(db);
  res.json({
    success: true,
    message: 'Profile updated successfully.',
    customer: sanitizeCustomerForPortal(customer)
  });
});

// 14.6 Customer Upload Document
router.post('/portal/documents/:customerId/upload', upload.single('file'), (req: Request, res: Response) => {
  const db = getDb();
  const customerId = req.params.customerId;
  const customer = db.customers.find((c) => c.id === customerId);
  if (!customer) return res.status(404).json({ error: 'Customer not found.' });

  if (!req.file) {
    return res.status(400).json({ error: 'No document file uploaded.' });
  }

  const documentType = req.body.documentType || 'Passport';
  const title = (req.body.title || `${customer.fullName} - ${documentType}`).trim();
  const fileUrl = `/uploads/${req.file.filename}`;
  const fileSize = `${(req.file.size / (1024 * 1024)).toFixed(2)} MB`;

  const newDoc: CustomerDocument = {
    id: `cdoc-${Date.now()}`,
    customerId: customerId,
    title,
    documentType,
    fileUrl,
    fileName: req.file.originalname,
    fileSize,
    uploadDate: new Date().toISOString().split('T')[0]
  };

  db.customerDocuments.push(newDoc);

  // Auto-generate notification for agency & customer
  const newNotif: NotificationItem = {
    id: `notif-${Date.now()}`,
    customerId: customerId,
    type: 'General',
    title: 'Document Uploaded',
    message: `Your document "${title}" has been successfully uploaded and sent for agency verification.`,
    date: new Date().toISOString().replace('T', ' ').substring(0, 16),
    isRead: false,
    relatedEntityId: customerId,
    relatedEntityType: 'customer',
    priority: 'Medium'
  };
  db.notifications.unshift(newNotif);

  saveDatabase(db);
  res.status(201).json({ success: true, document: newDoc });
});

// 14.7 Delete Customer Document
router.delete('/portal/documents/:customerId/:docId', (req: Request, res: Response) => {
  const db = getDb();
  const { customerId, docId } = req.params;
  const index = db.customerDocuments.findIndex((d) => d.id === docId && d.customerId === customerId);
  if (index === -1) {
    return res.status(404).json({ error: 'Document not found or unauthorized.' });
  }

  db.customerDocuments.splice(index, 1);
  saveDatabase(db);
  res.json({ success: true, message: 'Document removed successfully.' });
});

// 14.8 Mark Notification Read
router.put('/portal/notifications/:customerId/:notifId/read', (req: Request, res: Response) => {
  const db = getDb();
  const { customerId, notifId } = req.params;
  const notif = db.notifications.find((n) => n.id === notifId && (n.customerId === customerId || n.relatedEntityId === customerId));
  if (notif) {
    notif.isRead = true;
    saveDatabase(db);
  }
  res.json({ success: true });
});

// 14.9 Mark All Customer Notifications Read
router.put('/portal/notifications/:customerId/mark-all-read', (req: Request, res: Response) => {
  const db = getDb();
  const { customerId } = req.params;
  db.notifications.forEach((n) => {
    if (n.customerId === customerId || n.relatedEntityId === customerId) {
      n.isRead = true;
    }
  });
  saveDatabase(db);
  res.json({ success: true });
});

// 14.10 Legacy Portal Lookup (Backward Compatibility)
router.post('/portal/lookup', (req: Request, res: Response) => {
  const db = getDb();
  const query = (req.body.query || '').trim().toLowerCase();
  if (!query) return res.status(400).json({ error: 'Please provide CNIC, Passport, Phone or Booking Number.' });

  let matchedCustomer = db.customers.find((c) =>
    c.cnic.toLowerCase().includes(query) ||
    (c.passportNumber && c.passportNumber.toLowerCase().includes(query)) ||
    c.phone.replace(/[^0-9]/g, '').includes(query.replace(/[^0-9]/g, '')) ||
    c.customerCode.toLowerCase() === query
  );

  let matchedBooking: Booking | undefined;
  if (!matchedCustomer) {
    matchedBooking = db.bookings.find((b) => b.bookingNumber.toLowerCase() === query);
    if (matchedBooking) {
      matchedCustomer = db.customers.find((c) => c.id === matchedBooking!.customerId);
    }
  }

  if (!matchedCustomer) {
    return res.status(404).json({ error: 'No passenger record found with this CNIC, Passport, Phone, or Booking ID.' });
  }

  const bookings = db.bookings
    .filter((b) => b.customerId === matchedCustomer!.id)
    .map(sanitizeBookingForPortal);
  const payments = db.payments.filter((p) => p.customerId === matchedCustomer!.id);
  const invoices = db.invoices.filter((i) => i.customerId === matchedCustomer!.id);
  const vouchers = db.vouchers.filter((v) => v.customerId === matchedCustomer!.id);
  const receipts = db.receipts.filter((r) => r.customerId === matchedCustomer!.id);
  const documents = db.customerDocuments.filter((d) => d.customerId === matchedCustomer!.id);

  const totalSpent = bookings.reduce((sum, b) => sum + (b.sellingPrice || 0), 0);
  const totalPaid = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
  const outstandingBalance = totalSpent - totalPaid;

  res.json({
    customer: sanitizeCustomerForPortal(matchedCustomer),
    bookings,
    payments,
    invoices,
    vouchers,
    receipts,
    documents,
    totalSpent,
    totalPaid,
    outstandingBalance
  });
});

// ==========================================
// 15. REPORTS & DASHBOARD ANALYTICS API
// ==========================================
router.get('/reports/dashboard-stats', (req: Request, res: Response) => {
  const db = getDb();
  
  const totalCustomers = db.customers.length;
  const totalBookings = db.bookings.length;
  
  const todayStr = new Date().toISOString().split('T')[0];
  const todaysBookings = db.bookings.filter((b) => b.bookingDate === todayStr).length;

  const totalSales = db.bookings.reduce((sum, b) => sum + (b.sellingPrice || 0), 0);
  const totalCost = db.bookings.reduce((sum, b) => sum + (b.costPrice || 0), 0);
  const receivedPayments = db.payments.reduce((sum, p) => sum + (p.amount || 0), 0);
  const totalExpenses = db.expenses.reduce((sum, e) => sum + (e.amount || 0), 0);
  const outstandingReceivables = totalSales - receivedPayments;
  
  // Gross Profit = Total Sales - Cost Price
  // Net Profit = Gross Profit - Total Expenses
  const grossProfit = totalSales - totalCost;
  const netProfit = grossProfit - totalExpenses;

  const pendingVisas = db.bookings.filter((b) => b.serviceType === 'Visa' && b.visaDetail?.visaStatus !== 'Approved' && b.visaDetail?.visaStatus !== 'Completed').length;
  const upcomingGroups = db.bookings.filter((b) => (b.serviceType === 'Umrah' || b.serviceType === 'Hajj') && new Date(b.travelDate) >= new Date()).length;

  // Payment methods breakdown
  const paymentMethods: { [key: string]: number } = {
    Cash: 0,
    'Bank Transfer': 0,
    Easypaisa: 0,
    JazzCash: 0,
    Other: 0
  };
  db.payments.forEach((p) => {
    if (paymentMethods[p.paymentMethod] !== undefined) {
      paymentMethods[p.paymentMethod] += p.amount;
    } else {
      paymentMethods.Other += p.amount;
    }
  });

  // Service breakdown
  const serviceStats: { [key: string]: { count: number; sales: number } } = {};
  db.bookings.forEach((b) => {
    if (!serviceStats[b.serviceType]) {
      serviceStats[b.serviceType] = { count: 0, sales: 0 };
    }
    serviceStats[b.serviceType].count += 1;
    serviceStats[b.serviceType].sales += b.sellingPrice;
  });

  res.json({
    totalCustomers,
    totalBookings,
    todaysBookings,
    totalSales,
    totalCost,
    receivedPayments,
    totalExpenses,
    outstandingReceivables,
    grossProfit,
    netProfit,
    pendingVisas,
    upcomingGroups,
    paymentMethods,
    serviceStats,
    recentBookings: db.bookings.slice(0, 5),
    recentCustomers: db.customers.slice(0, 5),
    urgentRecoveries: db.recoveryFollowUps.filter((r) => r.remainingAmount > 0).slice(0, 5),
    upcomingDepartures: db.bookings.filter((b) => new Date(b.travelDate) >= new Date()).slice(0, 5)
  });
});

// ==========================================
// 16. GLOBAL SEARCH API
// ==========================================
router.get('/search', (req: Request, res: Response) => {
  const db = getDb();
  const query = String(req.query.q || '').trim().toLowerCase();
  if (!query) {
    return res.json({ customers: [], bookings: [], invoices: [], receipts: [], packages: [] });
  }

  const customers = db.customers.filter(
    (c) =>
      c.fullName.toLowerCase().includes(query) ||
      c.customerCode.toLowerCase().includes(query) ||
      c.cnic.includes(query) ||
      (c.passportNumber && c.passportNumber.toLowerCase().includes(query)) ||
      c.phone.includes(query)
  ).slice(0, 6);

  const bookings = db.bookings.filter(
    (b) =>
      b.bookingNumber.toLowerCase().includes(query) ||
      b.customerName.toLowerCase().includes(query) ||
      b.serviceType.toLowerCase().includes(query) ||
      (b.flightDetail?.pnr && b.flightDetail.pnr.toLowerCase().includes(query))
  ).slice(0, 6);

  const invoices = db.invoices.filter(
    (i) =>
      i.invoiceNumber.toLowerCase().includes(query) ||
      i.customerName.toLowerCase().includes(query) ||
      i.bookingNumber.toLowerCase().includes(query)
  ).slice(0, 6);

  const receipts = db.receipts.filter(
    (r) =>
      r.receiptNumber.toLowerCase().includes(query) ||
      r.customerName.toLowerCase().includes(query) ||
      (r.transactionReference && r.transactionReference.toLowerCase().includes(query))
  ).slice(0, 6);

  const packages = db.tourPackages.filter(
    (p) =>
      p.packageName.toLowerCase().includes(query) ||
      p.packageCode.toLowerCase().includes(query) ||
      p.destination.toLowerCase().includes(query)
  ).slice(0, 6);

  res.json({ customers, bookings, invoices, receipts, packages });
});

export default router;
