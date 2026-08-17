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
  CompanySettings,
  CustomerPortalData
} from '../types/index.ts';

const BASE_URL = '/api';

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP error! status: ${res.status}`);
  }
  return res.json();
}

export const api = {
  // Settings & Branding
  getSettings: (): Promise<CompanySettings> =>
    fetch(`${BASE_URL}/settings`).then(handleResponse<CompanySettings>),
  updateSettings: (data: Partial<CompanySettings>): Promise<{ success: boolean; settings: CompanySettings }> =>
    fetch(`${BASE_URL}/settings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(handleResponse<{ success: boolean; settings: CompanySettings }>),
  getBranding: (): Promise<any> =>
    fetch(`${BASE_URL}/branding`).then(handleResponse<any>),
  updateBranding: (data: any): Promise<{ success: boolean; branding: any; settings: CompanySettings }> =>
    fetch(`${BASE_URL}/branding`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(handleResponse<{ success: boolean; branding: any; settings: CompanySettings }>),

  // File Upload & Deletion
  uploadFile: async (file: File): Promise<{ success: boolean; fileUrl: string; fileName: string; fileSize: string }> => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${BASE_URL}/upload`, {
      method: 'POST',
      body: formData
    });
    return handleResponse(res);
  },
  deleteFile: async (fileUrl: string): Promise<{ success: boolean; message?: string }> => {
    return fetch(`${BASE_URL}/upload`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileUrl })
    }).then(handleResponse<{ success: boolean; message?: string }>);
  },

  // Users
  getUsers: (): Promise<User[]> =>
    fetch(`${BASE_URL}/users`).then(handleResponse<User[]>),
  getUser: (id: string): Promise<User> =>
    fetch(`${BASE_URL}/users/${id}`).then(handleResponse<User>),
  createUser: (data: Partial<User>): Promise<User> =>
    fetch(`${BASE_URL}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(handleResponse<User>),
  updateUser: (id: string, data: Partial<User>): Promise<User> =>
    fetch(`${BASE_URL}/users/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(handleResponse<User>),
  updateUserAvatar: (id: string, avatar: string): Promise<{ success: boolean; user: User }> =>
    fetch(`${BASE_URL}/users/${id}/avatar`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ avatar })
    }).then(handleResponse<{ success: boolean; user: User }>),
  deleteUser: (id: string): Promise<{ success: boolean }> =>
    fetch(`${BASE_URL}/users/${id}`, { method: 'DELETE' }).then(handleResponse<{ success: boolean }>),

  // Customers
  getCustomers: (): Promise<Customer[]> =>
    fetch(`${BASE_URL}/customers`).then(handleResponse<Customer[]>),
  getCustomer: (id: string): Promise<Customer & { bookings: Booking[]; payments: Payment[]; invoices: Invoice[]; receipts: Receipt[]; recoveryFollowUps: PaymentRecoveryItem[] }> =>
    fetch(`${BASE_URL}/customers/${id}`).then(handleResponse<Customer & { bookings: Booking[]; payments: Payment[]; invoices: Invoice[]; receipts: Receipt[]; recoveryFollowUps: PaymentRecoveryItem[] }>),
  createCustomer: (data: Partial<Customer>): Promise<Customer> =>
    fetch(`${BASE_URL}/customers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(handleResponse<Customer>),
  updateCustomer: (id: string, data: Partial<Customer>): Promise<Customer> =>
    fetch(`${BASE_URL}/customers/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(handleResponse<Customer>),
  deleteCustomer: (id: string): Promise<{ success: boolean }> =>
    fetch(`${BASE_URL}/customers/${id}`, { method: 'DELETE' }).then(handleResponse<{ success: boolean }>),

  // Customer Bank Accounts
  addCustomerBankAccount: (customerId: string, data: Partial<CustomerBankAccount>): Promise<CustomerBankAccount> =>
    fetch(`${BASE_URL}/customers/${customerId}/bank-accounts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(handleResponse<CustomerBankAccount>),
  deleteCustomerBankAccount: (accountId: string): Promise<{ success: boolean }> =>
    fetch(`${BASE_URL}/customers/bank-accounts/${accountId}`, { method: 'DELETE' }).then(handleResponse<{ success: boolean }>),

  // Customer Documents
  addCustomerDocument: (customerId: string, data: Partial<CustomerDocument>): Promise<CustomerDocument> =>
    fetch(`${BASE_URL}/customers/${customerId}/documents`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(handleResponse<CustomerDocument>),
  deleteCustomerDocument: (docId: string): Promise<{ success: boolean }> =>
    fetch(`${BASE_URL}/customers/documents/${docId}`, { method: 'DELETE' }).then(handleResponse<{ success: boolean }>),

  // Tour Packages
  getPackages: (): Promise<TourPackage[]> =>
    fetch(`${BASE_URL}/packages`).then(handleResponse<TourPackage[]>),
  getPackage: (id: string): Promise<TourPackage> =>
    fetch(`${BASE_URL}/packages/${id}`).then(handleResponse<TourPackage>),
  createPackage: (data: Partial<TourPackage>): Promise<TourPackage> =>
    fetch(`${BASE_URL}/packages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(handleResponse<TourPackage>),
  updatePackage: (id: string, data: Partial<TourPackage>): Promise<TourPackage> =>
    fetch(`${BASE_URL}/packages/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(handleResponse<TourPackage>),
  deletePackage: (id: string): Promise<{ success: boolean }> =>
    fetch(`${BASE_URL}/packages/${id}`, { method: 'DELETE' }).then(handleResponse<{ success: boolean }>),

  // Bookings
  getBookings: (): Promise<Booking[]> =>
    fetch(`${BASE_URL}/bookings`).then(handleResponse<Booking[]>),
  getBooking: (id: string): Promise<Booking & { payments: Payment[]; invoices: Invoice[]; vouchers: Voucher[]; receipts: Receipt[] }> =>
    fetch(`${BASE_URL}/bookings/${id}`).then(handleResponse<Booking & { payments: Payment[]; invoices: Invoice[]; vouchers: Voucher[]; receipts: Receipt[] }>),
  createBooking: (data: any): Promise<Booking> =>
    fetch(`${BASE_URL}/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(handleResponse<Booking>),
  updateBooking: (id: string, data: Partial<Booking>): Promise<Booking> =>
    fetch(`${BASE_URL}/bookings/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(handleResponse<Booking>),
  deleteBooking: (id: string): Promise<{ success: boolean }> =>
    fetch(`${BASE_URL}/bookings/${id}`, { method: 'DELETE' }).then(handleResponse<{ success: boolean }>),

  // Payments
  getPayments: (): Promise<Payment[]> =>
    fetch(`${BASE_URL}/payments`).then(handleResponse<Payment[]>),
  createPayment: (data: any): Promise<{ payment: Payment; receipt: Receipt }> =>
    fetch(`${BASE_URL}/payments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(handleResponse<{ payment: Payment; receipt: Receipt }>),
  deletePayment: (id: string): Promise<{ success: boolean }> =>
    fetch(`${BASE_URL}/payments/${id}`, { method: 'DELETE' }).then(handleResponse<{ success: boolean }>),

  // Invoices & Receipts & Vouchers
  getInvoices: (): Promise<Invoice[]> =>
    fetch(`${BASE_URL}/invoices`).then(handleResponse<Invoice[]>),
  createInvoice: (data: Partial<Invoice>): Promise<Invoice> =>
    fetch(`${BASE_URL}/invoices`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(handleResponse<Invoice>),

  getReceipts: (): Promise<Receipt[]> =>
    fetch(`${BASE_URL}/receipts`).then(handleResponse<Receipt[]>),

  getVouchers: (): Promise<Voucher[]> =>
    fetch(`${BASE_URL}/vouchers`).then(handleResponse<Voucher[]>),
  createVoucher: (data: Partial<Voucher>): Promise<Voucher> =>
    fetch(`${BASE_URL}/vouchers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(handleResponse<Voucher>),

  // Company Bank Accounts
  getCompanyBankAccounts: (): Promise<CompanyBankAccount[]> =>
    fetch(`${BASE_URL}/company-bank-accounts`).then(handleResponse<CompanyBankAccount[]>),
  createCompanyBankAccount: (data: Partial<CompanyBankAccount>): Promise<CompanyBankAccount> =>
    fetch(`${BASE_URL}/company-bank-accounts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(handleResponse<CompanyBankAccount>),
  updateCompanyBankAccount: (id: string, data: Partial<CompanyBankAccount>): Promise<CompanyBankAccount> =>
    fetch(`${BASE_URL}/company-bank-accounts/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(handleResponse<CompanyBankAccount>),
  deleteCompanyBankAccount: (id: string): Promise<{ success: boolean }> =>
    fetch(`${BASE_URL}/company-bank-accounts/${id}`, { method: 'DELETE' }).then(handleResponse<{ success: boolean }>),

  // Expenses
  getExpenses: (): Promise<Expense[]> =>
    fetch(`${BASE_URL}/expenses`).then(handleResponse<Expense[]>),
  createExpense: (data: Partial<Expense>): Promise<Expense> =>
    fetch(`${BASE_URL}/expenses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(handleResponse<Expense>),
  deleteExpense: (id: string): Promise<{ success: boolean }> =>
    fetch(`${BASE_URL}/expenses/${id}`, { method: 'DELETE' }).then(handleResponse<{ success: boolean }>),

  // Staff & Payroll
  getStaff: (): Promise<Staff[]> =>
    fetch(`${BASE_URL}/staff`).then(handleResponse<Staff[]>),
  createStaff: (data: Partial<Staff>): Promise<Staff> =>
    fetch(`${BASE_URL}/staff`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(handleResponse<Staff>),
  getSalarySlips: (): Promise<SalarySlip[]> =>
    fetch(`${BASE_URL}/salary-slips`).then(handleResponse<SalarySlip[]>),
  createSalarySlip: (data: any): Promise<SalarySlip> =>
    fetch(`${BASE_URL}/salary-slips`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(handleResponse<SalarySlip>),
  deleteSalarySlip: (id: string): Promise<{ success: boolean }> =>
    fetch(`${BASE_URL}/salary-slips/${id}`, { method: 'DELETE' }).then(handleResponse<{ success: boolean }>),

  // Suppliers
  getSuppliers: (): Promise<Supplier[]> =>
    fetch(`${BASE_URL}/suppliers`).then(handleResponse<Supplier[]>),
  createSupplier: (data: Partial<Supplier>): Promise<Supplier> =>
    fetch(`${BASE_URL}/suppliers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(handleResponse<Supplier>),

  // Payment Recovery
  getRecoveryItems: (): Promise<PaymentRecoveryItem[]> =>
    fetch(`${BASE_URL}/recovery`).then(handleResponse<PaymentRecoveryItem[]>),
  createRecoveryItem: (data: Partial<PaymentRecoveryItem>): Promise<PaymentRecoveryItem> =>
    fetch(`${BASE_URL}/recovery`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(handleResponse<PaymentRecoveryItem>),
  updateRecoveryItem: (id: string, data: Partial<PaymentRecoveryItem>): Promise<PaymentRecoveryItem> =>
    fetch(`${BASE_URL}/recovery/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(handleResponse<PaymentRecoveryItem>),

  // Notifications & Tasks
  getNotifications: (): Promise<NotificationItem[]> =>
    fetch(`${BASE_URL}/notifications`).then(handleResponse<NotificationItem[]>),
  markNotificationRead: (id: string): Promise<{ success: boolean }> =>
    fetch(`${BASE_URL}/notifications/${id}/read`, { method: 'PUT' }).then(handleResponse<{ success: boolean }>),
  markAllNotificationsRead: (): Promise<{ success: boolean }> =>
    fetch(`${BASE_URL}/notifications/mark-all-read`, { method: 'PUT' }).then(handleResponse<{ success: boolean }>),

  getTasks: (): Promise<StaffTask[]> =>
    fetch(`${BASE_URL}/tasks`).then(handleResponse<StaffTask[]>),
  createTask: (data: Partial<StaffTask>): Promise<StaffTask> =>
    fetch(`${BASE_URL}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(handleResponse<StaffTask>),
  updateTask: (id: string, data: Partial<StaffTask>): Promise<StaffTask> =>
    fetch(`${BASE_URL}/tasks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(handleResponse<StaffTask>),
  deleteTask: (id: string): Promise<{ success: boolean }> =>
    fetch(`${BASE_URL}/tasks/${id}`, { method: 'DELETE' }).then(handleResponse<{ success: boolean }>),

  // Customer Portal APIs
  portalLookup: (query: string): Promise<any> =>
    fetch(`${BASE_URL}/portal/lookup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query })
    }).then(handleResponse<any>),

  getPortalCustomersList: (): Promise<Array<{
    id: string;
    customerCode: string;
    fullName: string;
    phone: string;
    email: string;
    cnic: string;
    passportNumber: string;
    profileImage: string;
    city: string;
    totalBookings: number;
  }>> => fetch(`${BASE_URL}/portal/customers/list`).then(handleResponse<any>),

  portalLogin: (identifier: string, password?: string): Promise<{
    success: boolean;
    customer: Customer;
    token: string;
  }> =>
    fetch(`${BASE_URL}/portal/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, password })
    }).then(handleResponse<any>),

  portalChangePassword: (customerId: string, data: { currentPassword?: string; newPassword?: string; newPin?: string }): Promise<{ success: boolean; message: string }> =>
    fetch(`${BASE_URL}/portal/auth/change-password/${customerId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(handleResponse<any>),

  getPortalData: (customerId: string): Promise<CustomerPortalData> =>
    fetch(`${BASE_URL}/portal/data/${customerId}`).then(handleResponse<CustomerPortalData>),

  updatePortalProfile: (customerId: string, data: Partial<Customer>): Promise<{ success: boolean; message: string; customer: Customer }> =>
    fetch(`${BASE_URL}/portal/profile/${customerId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(handleResponse<any>),

  uploadPortalDocument: (customerId: string, formData: FormData): Promise<{ success: boolean; document: CustomerDocument }> =>
    fetch(`${BASE_URL}/portal/documents/${customerId}/upload`, {
      method: 'POST',
      body: formData
    }).then(handleResponse<any>),

  deletePortalDocument: (customerId: string, docId: string): Promise<{ success: boolean; message: string }> =>
    fetch(`${BASE_URL}/portal/documents/${customerId}/${docId}`, {
      method: 'DELETE'
    }).then(handleResponse<any>),

  markPortalNotificationRead: (customerId: string, notifId: string): Promise<{ success: boolean }> =>
    fetch(`${BASE_URL}/portal/notifications/${customerId}/${notifId}/read`, {
      method: 'PUT'
    }).then(handleResponse<any>),

  markAllPortalNotificationsRead: (customerId: string): Promise<{ success: boolean }> =>
    fetch(`${BASE_URL}/portal/notifications/${customerId}/mark-all-read`, {
      method: 'PUT'
    }).then(handleResponse<any>),

  // Analytics & Dashboard Stats
  getDashboardStats: (): Promise<any> =>
    fetch(`${BASE_URL}/reports/dashboard-stats`).then(handleResponse<any>),

  // Helper Aliases for seamless modular calls
  getPayroll: (): Promise<SalarySlip[]> =>
    fetch(`${BASE_URL}/salary-slips`).then(handleResponse<SalarySlip[]>),
  createPayrollItem: (data: any): Promise<SalarySlip> =>
    fetch(`${BASE_URL}/salary-slips`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(handleResponse<SalarySlip>),
  getBookingById: (id: string): Promise<any> =>
    fetch(`${BASE_URL}/bookings/${id}`).then(handleResponse<any>),
  getPaymentRecoveryList: (): Promise<PaymentRecoveryItem[]> =>
    fetch(`${BASE_URL}/recovery`).then(handleResponse<PaymentRecoveryItem[]>),
  updatePaymentRecoveryItem: (id: string, data: Partial<PaymentRecoveryItem>): Promise<PaymentRecoveryItem> =>
    fetch(`${BASE_URL}/recovery/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(handleResponse<PaymentRecoveryItem>),
  searchGlobal: (query: string): Promise<any> =>
    fetch(`${BASE_URL}/search?q=${encodeURIComponent(query)}`).then(handleResponse<any>)
};

