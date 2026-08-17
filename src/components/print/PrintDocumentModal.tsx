import React, { useRef, useEffect } from 'react';
import { Printer, Download, X, Building2, CheckCircle2, ShieldCheck, Phone, Mail, Globe, MapPin, User, Calendar, DollarSign, FileText, CreditCard } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { useAuth } from '../../context/AuthContext.tsx';
import { formatPKR, formatDate, formatCNIC, formatPakPhone } from '../../lib/formatters.ts';
import { printHtmlViaIframe, generateDocumentHtml, downloadDocumentPdf } from '../../lib/printService.ts';

export type DocumentType =
  | 'invoice'
  | 'receipt'
  | 'salary-slip'
  | 'payroll-slip'
  | 'flight-ticket'
  | 'flight-voucher'
  | 'hotel-voucher'
  | 'umrah-voucher'
  | 'hajj-voucher'
  | 'transport-voucher'
  | 'visa-doc'
  | 'visa-voucher'
  | 'package-brochure'
  | 'package-voucher'
  | 'customer-profile'
  | 'customer-statement'
  | 'booking-details'
  | 'report'
  | string;

interface PrintDocumentModalProps {
  isOpen: boolean;
  onClose: () => void;
  documentType: DocumentType;
  data: any;
  title?: string;
  autoPrint?: boolean;
}

export const PrintDocumentModal: React.FC<PrintDocumentModalProps> = ({
  isOpen,
  onClose,
  documentType,
  data,
  title,
  autoPrint = false
}) => {
  const { settings } = useAuth();
  const printRef = useRef<HTMLDivElement>(null);

  const s = settings || {
    companyName: 'Safir Travel & Tours (Pvt) Ltd',
    tagline: 'Premier Umrah, Hajj & International Travel Management',
    dtsLicenseNumber: 'DTS-LHR-4829/2020',
    iataNumber: '27-3 4829 4',
    ntnNumber: '7482910-8',
    address: 'Suite # 402, 4th Floor, Al-Hafeez Heights, Gulberg III, Lahore',
    city: 'Lahore',
    phone: '+92 42 35789120',
    mobile: '+92 300 8456789',
    email: 'info@safirtravels.com.pk',
    website: 'www.safirtravels.com.pk',
    termsAndConditions: 'All tickets and vouchers are subject to airline, hotel, and government regulations. Payment must be cleared prior to ticket issuance.'
  };

  const handlePrint = async () => {
    try {
      const html = generateDocumentHtml(documentType, data, s);
      const docTitle = `${documentType.toUpperCase()}-${data?.invoiceNumber || data?.receiptNumber || data?.slipNumber || data?.voucherNumber || data?.bookingNumber || data?.customerCode || 'DOC'}`;
      await printHtmlViaIframe(html, docTitle);
    } catch (e) {
      console.error('Direct print failed, using native window.print()', e);
      window.focus();
      window.print();
    }
  };

  // Automatically trigger native print dialog if autoPrint is enabled
  useEffect(() => {
    if (isOpen && autoPrint && data) {
      const timer = setTimeout(() => {
        handlePrint();
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [isOpen, autoPrint, data]);

  if (!isOpen || !data) return null;

  const handleDownloadPdf = async () => {
    if (!printRef.current) return;
    const docId = data.invoiceNumber || data.receiptNumber || data.slipNumber || data.voucherNumber || data.bookingNumber || data.customerCode || 'document';
    const filename = `${documentType}-${docId}`;
    await downloadDocumentPdf(printRef.current, filename);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/80 backdrop-blur-sm flex flex-col items-center justify-start p-2 sm:p-6 print:p-0 print:bg-white printable-modal-wrapper">
      {/* Top Floating Control Bar - Excluded from Print */}
      <div className="no-print w-full max-w-4xl bg-slate-900 border border-slate-700 text-white rounded-xl px-5 py-3 mb-4 flex items-center justify-between shadow-2xl shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg">
            <Printer className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white capitalize">
              {title || `${documentType.replace('-', ' ')} Preview`}
            </h3>
            <p className="text-xs text-slate-400">Official Pakistani A4 Single-Sheet Layout</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleDownloadPdf}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            Download PDF
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Print Now
          </button>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-colors ml-2 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Actual A4 Printable Sheet */}
      <div
        ref={printRef}
        className="printable-document bg-white text-slate-900 w-full max-w-4xl p-6 sm:p-8 shadow-2xl rounded-2xl print:rounded-none print:shadow-none print:p-2 font-sans border border-slate-200 print:border-none"
      >
        {/* Header with Company Details & DTS / NTN Info */}
        <div className="flex justify-between items-start border-b-2 border-emerald-700 pb-4 mb-4">
          <div className="flex items-start gap-3">
            <img
              src={(s as any).branding?.invoiceLogo || (s as any).branding?.mainLogo || (s as any).logoUrl || '/images/brand/logo.svg'}
              alt="Agency Logo"
              className="w-12 h-12 rounded-lg object-contain bg-white border border-slate-200 p-1 shrink-0 shadow-xs"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = '/images/brand/logo.svg';
              }}
            />
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 tracking-tight font-heading leading-tight">
                {s.companyName}
              </h1>
              <p className="text-[11px] font-semibold text-emerald-700 uppercase tracking-wider mt-0.5">
                {s.tagline}
              </p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[10px] text-slate-500 mt-1">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-slate-400" />
                  {s.address}
                </span>
                <span className="flex items-center gap-1">
                  <Phone className="w-3 h-3 text-slate-400" />
                  {s.phone} / {s.mobile}
                </span>
              </div>
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="inline-block bg-slate-50 border border-slate-200 rounded-lg p-2 text-left text-[10px] space-y-0.5">
              <div>
                <span className="text-slate-500 font-medium">Govt. DTS Lic #:</span>{' '}
                <span className="font-bold text-slate-800">{s.dtsLicenseNumber}</span>
              </div>
              <div>
                <span className="text-slate-500 font-medium">IATA Code:</span>{' '}
                <span className="font-bold text-slate-800">{s.iataNumber}</span>
              </div>
              <div>
                <span className="text-slate-500 font-medium">NTN Tax #:</span>{' '}
                <span className="font-bold text-slate-800">{s.ntnNumber}</span>
              </div>
            </div>
          </div>
        </div>

        {/* ==================================================== */}
        {/* INVOICE TEMPLATE */}
        {/* ==================================================== */}
        {documentType === 'invoice' && (
          <div>
            <div className="flex justify-between items-center bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5 mb-4">
              <div>
                <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">
                  Tax / Commercial Invoice
                </span>
                <h2 className="text-lg font-extrabold text-slate-900">{data.invoiceNumber}</h2>
              </div>
              <div className="text-right text-[11px]">
                <p className="text-slate-600">
                  Date: <span className="font-bold text-slate-900">{formatDate(data.date)}</span>
                </p>
                <p className="text-slate-600">
                  Due Date: <span className="font-bold text-slate-900">{formatDate(data.dueDate || data.date)}</span>
                </p>
                <p className="text-slate-600">
                  Status:{' '}
                  <span
                    className={`font-bold uppercase ${
                      data.paymentStatus === 'Paid'
                        ? 'text-emerald-600'
                        : data.paymentStatus === 'Partially Paid'
                        ? 'text-amber-600'
                        : 'text-rose-600'
                    }`}
                  >
                    {data.paymentStatus}
                  </span>
                </p>
              </div>
            </div>

            {/* Bill To Info */}
            <div className="grid grid-cols-2 gap-4 bg-slate-50 border border-slate-200 rounded-xl p-3 mb-4 text-[11px]">
              <div>
                <p className="text-slate-400 font-bold uppercase tracking-wider text-[9px] mb-0.5">Billed To Customer</p>
                <h3 className="text-xs font-bold text-slate-900">{data.customerName}</h3>
                {data.customerPhone && <p className="text-slate-600">Phone: {formatPakPhone(data.customerPhone)}</p>}
                {data.customerCnic && <p className="text-slate-600">CNIC: {formatCNIC(data.customerCnic)}</p>}
                {data.customerPassport && <p className="text-slate-600">Passport: {data.customerPassport}</p>}
                {data.customerAddress && <p className="text-slate-600 truncate">{data.customerAddress}</p>}
              </div>
              <div>
                <p className="text-slate-400 font-bold uppercase tracking-wider text-[9px] mb-0.5">Booking Reference</p>
                <p className="text-slate-900 font-bold text-xs">{data.bookingNumber || 'Direct Service'}</p>
                <p className="text-slate-600">Service: {data.serviceType}</p>
                <p className="text-slate-600">Mode: {data.paymentMethod || 'Bank / Cash'}</p>
                <p className="text-slate-600">Issued By: {data.createdBy || 'Safir Operations'}</p>
              </div>
            </div>

            {/* Line Items Table */}
            <table className="w-full text-left text-[11px] mb-4 border border-slate-200 rounded-xl overflow-hidden">
              <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200 text-[10px]">
                <tr>
                  <th className="py-2 px-3">#</th>
                  <th className="py-2 px-3">Description & Service Details</th>
                  <th className="py-2 px-3 text-center">Qty</th>
                  <th className="py-2 px-3 text-right">Unit Rate</th>
                  <th className="py-2 px-3 text-right">Total (PKR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.items && data.items.length > 0 ? (
                  data.items.map((item: any, idx: number) => (
                    <tr key={idx} className="hover:bg-slate-50/50">
                      <td className="py-2 px-3 text-slate-500">{idx + 1}</td>
                      <td className="py-2 px-3 font-semibold text-slate-900">{item.description}</td>
                      <td className="py-2 px-3 text-center text-slate-700">{item.quantity}</td>
                      <td className="py-2 px-3 text-right text-slate-700">{formatPKR(item.unitPrice)}</td>
                      <td className="py-2 px-3 text-right font-bold text-slate-900">{formatPKR(item.total)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="py-2 px-3 text-slate-500">1</td>
                    <td className="py-2 px-3 font-semibold text-slate-900">
                      {data.serviceType} Booking #{data.bookingNumber}
                    </td>
                    <td className="py-2 px-3 text-center text-slate-700">1</td>
                    <td className="py-2 px-3 text-right text-slate-700">{formatPKR(data.totalAmount)}</td>
                    <td className="py-2 px-3 text-right font-bold text-slate-900">{formatPKR(data.totalAmount)}</td>
                  </tr>
                )}
              </tbody>
            </table>

            {/* Financial Summary Calculation */}
            <div className="flex justify-between items-start mb-4 text-[11px]">
              <div className="w-1/2 pr-4">
                <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-3 text-[10px]">
                  <p className="font-bold text-emerald-900 mb-0.5">Company Bank Account (Pakistan):</p>
                  <p className="text-slate-700">Bank: <span className="font-semibold">Meezan Bank Limited</span></p>
                  <p className="text-slate-700">Title: <span className="font-semibold">{s.companyName}</span></p>
                  <p className="text-slate-700">IBAN: <span className="font-mono font-semibold">PK65MEZN0002010103948291</span></p>
                  <p className="text-slate-700">Easypaisa / JazzCash: <span className="font-semibold">0300-8456789</span></p>
                </div>
              </div>
              <div className="w-1/2 pl-4 space-y-1">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal:</span>
                  <span className="font-semibold text-slate-900">{formatPKR(data.subtotal || data.totalAmount)}</span>
                </div>
                {data.discount > 0 && (
                  <div className="flex justify-between text-rose-600">
                    <span>Discount:</span>
                    <span>- {formatPKR(data.discount)}</span>
                  </div>
                )}
                {data.taxAmount > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>GST / Taxes:</span>
                    <span>{formatPKR(data.taxAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-slate-200 pt-1 text-xs font-bold text-slate-900">
                  <span>Total Invoiced:</span>
                  <span className="text-emerald-700">{formatPKR(data.totalAmount)}</span>
                </div>
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Amount Paid:</span>
                  <span>{formatPKR(data.paidAmount || 0)}</span>
                </div>
                <div className="flex justify-between border-t border-dashed border-slate-200 pt-1 text-xs font-bold text-rose-700">
                  <span>Balance Due:</span>
                  <span>{formatPKR(data.remainingAmount !== undefined ? data.remainingAmount : (data.totalAmount - (data.paidAmount || 0)))}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================================================== */}
        {/* PAYMENT RECEIPT TEMPLATE */}
        {/* ==================================================== */}
        {documentType === 'receipt' && (
          <div>
            <div className="flex justify-between items-center bg-sky-50 border border-sky-200 rounded-xl px-4 py-2.5 mb-4">
              <div>
                <span className="text-[10px] font-bold text-sky-800 uppercase tracking-wider">
                  Official Payment Receipt
                </span>
                <h2 className="text-lg font-extrabold text-slate-900">{data.receiptNumber}</h2>
              </div>
              <div className="text-right text-[11px]">
                <p className="text-slate-600">
                  Date: <span className="font-bold text-slate-900">{formatDate(data.date)}</span>
                </p>
                <p className="text-slate-600">
                  Received By: <span className="font-bold text-slate-900">{data.receivedBy || data.recordedBy || 'Accounts'}</span>
                </p>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 mb-4 space-y-3 text-[11px]">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-slate-500 block text-[10px]">Received With Thanks From:</span>
                  <span className="text-sm font-bold text-slate-900">{data.customerName}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Booking / Reference:</span>
                  <span className="text-xs font-bold text-slate-900">{data.bookingNumber} ({data.serviceType || 'Travel'})</span>
                </div>
              </div>

              <div className="border-t border-slate-200 pt-2 grid grid-cols-3 gap-4 text-[10px]">
                <div>
                  <span className="text-slate-500 block">Payment Method:</span>
                  <span className="font-bold text-slate-900 text-xs">{data.paymentMethod}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Bank / Account:</span>
                  <span className="font-bold text-slate-900 text-xs">{data.companyBankAccountName || 'Counter Cash'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">TRX / Reference ID:</span>
                  <span className="font-bold text-slate-900 text-xs font-mono">{data.transactionReference || 'N/A'}</span>
                </div>
              </div>
            </div>

            {/* Big Amount Paid Banner */}
            <div className="bg-emerald-600 text-white rounded-xl p-4 mb-4 text-center shadow-sm">
              <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-100 block mb-0.5">
                Amount Received in Cleared Funds
              </span>
              <div className="text-2xl font-extrabold">{formatPKR(data.amountPaid || data.amount || 0)}</div>
            </div>

            {/* Balance Details */}
            <div className="border border-slate-200 rounded-xl p-3 mb-4 grid grid-cols-3 gap-3 text-center text-[11px]">
              <div>
                <span className="text-slate-500 block text-[10px]">Total Booking Value</span>
                <span className="text-xs font-bold text-slate-900">{formatPKR(data.totalBookingAmount || data.amountPaid || data.amount || 0)}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">Total Paid to Date</span>
                <span className="text-xs font-bold text-emerald-700">{formatPKR(data.totalPaidToDate || data.amountPaid || data.amount || 0)}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">Remaining Balance</span>
                <span className="text-xs font-bold text-rose-700">{formatPKR(data.remainingBalance || 0)}</span>
              </div>
            </div>
          </div>
        )}

        {/* ==================================================== */}
        {/* SALARY SLIP / PAYROLL TEMPLATE */}
        {/* ==================================================== */}
        {(documentType === 'salary-slip' || documentType === 'payroll-slip') && (
          <div>
            <div className="flex justify-between items-center bg-indigo-50 border border-indigo-200 rounded-xl px-4 py-2.5 mb-4">
              <div>
                <span className="text-[10px] font-bold text-indigo-800 uppercase tracking-wider">
                  Monthly Staff Salary Slip
                </span>
                <h2 className="text-lg font-extrabold text-slate-900">{data.slipNumber || `SLP-${data.id || '001'}`}</h2>
              </div>
              <div className="text-right text-[11px]">
                <p className="text-slate-600">
                  Month / Year: <span className="font-bold text-slate-900">{data.month || 'Current'} {data.year || ''}</span>
                </p>
                <p className="text-slate-600">
                  Disbursed Date: <span className="font-bold text-slate-900">{formatDate(data.paymentDate || data.createdAt || new Date().toISOString())}</span>
                </p>
              </div>
            </div>

            {/* Employee Info */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 mb-4 grid grid-cols-2 gap-4 text-[11px]">
              <div>
                <span className="text-slate-400 font-bold block text-[10px]">Staff Member:</span>
                <span className="text-xs font-bold text-slate-900">{data.staffName}</span>
                <span className="text-slate-600 block mt-0.5">Designation: {data.designation || data.staffRole || 'Travel Consultant'}</span>
                <span className="text-slate-600 block">Department: {data.department || 'Operations'}</span>
              </div>
              <div>
                <span className="text-slate-400 font-bold block text-[10px]">Disbursement Details:</span>
                <span className="font-bold text-slate-900">{data.paymentMethod || 'Bank Transfer (Meezan)'}</span>
                <span className="text-slate-600 block mt-0.5">Status: <span className="font-bold text-emerald-600">{data.status || 'Paid'}</span></span>
                <span className="text-slate-600 block">Prepared By: {data.generatedBy || 'Safir HR & Accounts'}</span>
              </div>
            </div>

            {/* Allowances vs Deductions Breakdown Table */}
            <div className="grid grid-cols-2 gap-4 mb-4 text-[11px]">
              <div className="border border-emerald-200 rounded-xl overflow-hidden">
                <div className="bg-emerald-100 text-emerald-900 px-3 py-1.5 font-bold uppercase text-[10px]">
                  Earnings & Allowances
                </div>
                <div className="p-3 space-y-1.5">
                  <div className="flex justify-between">
                    <span>Base Salary:</span>
                    <span className="font-bold">{formatPKR(data.basicSalary || data.baseSalary || 0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>House Rent Allowance:</span>
                    <span>{formatPKR(data.houseRentAllowance || 0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Medical & Transport:</span>
                    <span>{formatPKR((data.medicalAllowance || 0) + (data.transportAllowance || 0))}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Sales Commission:</span>
                    <span className="font-semibold text-emerald-700">{formatPKR(data.bonusAllowance || data.commissions || 0)}</span>
                  </div>
                  <div className="flex justify-between border-t border-emerald-200 pt-1 font-bold text-emerald-800">
                    <span>Gross Earnings:</span>
                    <span>{formatPKR((data.basicSalary || data.baseSalary || 0) + (data.totalAllowances || data.bonusAllowance || data.commissions || 0))}</span>
                  </div>
                </div>
              </div>

              <div className="border border-rose-200 rounded-xl overflow-hidden">
                <div className="bg-rose-100 text-rose-900 px-3 py-1.5 font-bold uppercase text-[10px]">
                  Deductions
                </div>
                <div className="p-3 space-y-1.5">
                  <div className="flex justify-between">
                    <span>Income Tax (FBR):</span>
                    <span>{formatPKR(data.incomeTaxDeduction || 0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Absence / Unpaid Leaves:</span>
                    <span>{formatPKR(data.absenceDeduction || 0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Advance / Loan Recovery:</span>
                    <span>{formatPKR(data.loanDeduction || 0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Other Deductions:</span>
                    <span>{formatPKR(data.otherDeduction || data.deductions || 0)}</span>
                  </div>
                  <div className="flex justify-between border-t border-rose-200 pt-1 font-bold text-rose-800">
                    <span>Total Deductions:</span>
                    <span>{formatPKR(data.totalDeductions || data.deductions || 0)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Net Salary Box */}
            <div className="bg-slate-900 text-white rounded-xl p-3.5 mb-4 flex justify-between items-center">
              <div>
                <span className="text-[10px] uppercase text-slate-400 font-bold tracking-wider">Net Salary Payable</span>
                <p className="text-[11px] text-slate-300">Amount Credited to Employee Account</p>
              </div>
              <div className="text-xl font-extrabold text-emerald-400">
                {formatPKR(data.netSalary || ((data.baseSalary || data.basicSalary || 0) + (data.commissions || 0) - (data.deductions || 0)))}
              </div>
            </div>
          </div>
        )}

        {/* ==================================================== */}
        {/* FLIGHT E-TICKET & CONFIRMATION */}
        {/* ==================================================== */}
        {(documentType === 'flight-ticket' || documentType === 'flight-voucher' || (documentType === 'umrah-voucher' && data.serviceType === 'Flight')) && (
          <div>
            <div className="flex justify-between items-center bg-sky-50 border border-sky-200 rounded-xl px-4 py-2.5 mb-4">
              <div>
                <span className="text-[10px] font-bold text-sky-800 uppercase tracking-wider">
                  Electronic Flight Ticket / Travel Confirmation
                </span>
                <h2 className="text-lg font-extrabold text-slate-900">
                  PNR: {data.flightDetail?.pnr || 'CONFIRMED'}
                </h2>
              </div>
              <div className="text-right text-[11px]">
                <p className="text-slate-600">Booking Ref: <span className="font-bold">{data.bookingNumber}</span></p>
                <p className="text-slate-600">Airline: <span className="font-bold">{data.flightDetail?.airline || 'PIA / Saudia / Emirates'}</span></p>
              </div>
            </div>

            {/* Passenger List */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 mb-4 text-[11px]">
              <span className="text-slate-400 font-bold uppercase block text-[9px] mb-1">Passenger Information</span>
              <div className="space-y-1">
                {data.passengers && data.passengers.length > 0 ? (
                  data.passengers.map((p: any, i: number) => (
                    <div key={i} className="flex justify-between items-center py-0.5 border-b border-slate-200 last:border-none">
                      <span className="font-bold text-slate-900">{i + 1}. {p.title || ''} {p.fullName} ({p.passengerType || 'Adult'})</span>
                      <span className="text-slate-600">Passport: {p.passportNumber || 'N/A'} | Ticket: {p.ticketNumber || 'ELECTRONIC'}</span>
                    </div>
                  ))
                ) : (
                  <div className="flex justify-between items-center py-0.5">
                    <span className="font-bold text-slate-900">1. {data.customerName} (Lead Passenger)</span>
                    <span className="text-slate-600">Passport: {data.customerPassport || 'Verified'} | Ticket: ELECTRONIC</span>
                  </div>
                )}
              </div>
            </div>

            {/* Flight Itinerary Card */}
            <div className="border border-slate-200 rounded-xl p-4 mb-4 text-[11px] space-y-3">
              <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                <span className="font-bold text-slate-800 text-xs">Outbound Flight: {data.flightDetail?.flightNumber || 'Direct Sector'}</span>
                <span className="bg-sky-100 text-sky-800 font-bold text-[10px] px-2 py-0.5 rounded-full">
                  {data.flightDetail?.cabinClass || 'Economy'} ({data.flightDetail?.baggageAllowance || '30 KG Baggage'})
                </span>
              </div>
              <div className="grid grid-cols-3 gap-4 text-center items-center">
                <div className="text-left">
                  <span className="text-[10px] text-slate-400 block">Departure</span>
                  <span className="text-xs font-bold text-slate-900 block">{data.flightDetail?.departureAirport || 'Lahore (LHE)'}</span>
                  <span className="text-[11px] text-emerald-700 font-semibold">{data.flightDetail?.departureDateTime || formatDate(data.travelDate)}</span>
                </div>
                <div className="flex flex-col items-center">
                  <span className="text-[9px] text-slate-400">Confirmed Leg</span>
                  <div className="w-full h-0.5 bg-slate-300 relative my-1">
                    <div className="w-2 h-2 rounded-full bg-sky-600 absolute left-1/2 -top-[3px] transform -translate-x-1/2"></div>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 block">Arrival</span>
                  <span className="text-xs font-bold text-slate-900 block">{data.flightDetail?.arrivalAirport || 'Jeddah (JED)'}</span>
                  <span className="text-[11px] text-emerald-700 font-semibold">{data.flightDetail?.arrivalDateTime || formatDate(data.travelDate)}</span>
                </div>
              </div>

              {data.flightDetail?.returnFlightNumber && (
                <div className="border-t border-slate-100 pt-2 mt-2">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-slate-800">Return Flight: {data.flightDetail.returnFlightNumber}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-4 text-center items-center">
                    <div className="text-left">
                      <span className="text-xs font-bold text-slate-900 block">{data.flightDetail.returnDepartureAirport}</span>
                      <span className="text-[10px] text-emerald-700 font-semibold">{data.flightDetail.returnDepartureDateTime}</span>
                    </div>
                    <div className="flex flex-col items-center">
                      <span className="text-[9px] text-slate-400">Return Leg</span>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold text-slate-900 block">{data.flightDetail.returnArrivalAirport}</span>
                      <span className="text-[10px] text-emerald-700 font-semibold">{data.flightDetail.returnArrivalDateTime}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================================================== */}
        {/* UMRAH / HAJJ / HOTEL / TRANSPORT / VOUCHER */}
        {/* ==================================================== */}
        {(documentType === 'umrah-voucher' ||
          documentType === 'hajj-voucher' ||
          documentType === 'hotel-voucher' ||
          documentType === 'transport-voucher' ||
          documentType === 'package-voucher' ||
          documentType.includes('voucher')) &&
          documentType !== 'flight-voucher' && (
          <div>
            <div className="flex justify-between items-center bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5 mb-4">
              <div>
                <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">
                  Official Travel Service Voucher
                </span>
                <h2 className="text-lg font-extrabold text-slate-900">
                  {data.voucherNumber || `VCH-${data.bookingNumber || data.id || 'CONFIRMED'}`}
                </h2>
              </div>
              <div className="text-right text-[11px]">
                <p className="text-slate-600">Booking Ref: <span className="font-bold text-slate-900">{data.bookingNumber || data.voucherNumber}</span></p>
                <p className="text-slate-600">Travel Date: <span className="font-bold text-slate-900">{formatDate(data.travelDate || data.issueDate || data.checkInDate || new Date().toISOString())}</span></p>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 mb-4 text-[11px] space-y-2.5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-slate-400 block text-[10px] font-bold">Lead Guest / Pilgrim:</span>
                  <span className="text-xs font-bold text-slate-900">{data.customerName}</span>
                  {data.customerPhone && <span className="text-slate-600 block">Contact: {formatPakPhone(data.customerPhone)}</span>}
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] font-bold">Service & Category:</span>
                  <span className="text-xs font-bold text-emerald-800">{data.serviceType || data.voucherType || 'Travel Services'}</span>
                  <span className="text-slate-600 block">Supplier: {data.supplierName || 'Safir Ground Operations'}</span>
                </div>
              </div>

              {data.serviceDetails && (
                <div className="border-t border-slate-200 pt-2">
                  <span className="font-bold text-slate-700 block mb-0.5 text-[10px]">Service Summary & Inclusions:</span>
                  <p className="text-slate-800 bg-white p-2.5 rounded-lg border border-slate-200 leading-relaxed text-[11px]">
                    {data.serviceDetails}
                  </p>
                </div>
              )}

              {data.hotelDetail && (
                <div className="border-t border-slate-200 pt-2 grid grid-cols-2 gap-3">
                  <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                    <span className="font-bold text-slate-900 block text-[11px]">Hotel & Location</span>
                    <p className="text-xs text-emerald-700 font-semibold">{data.hotelDetail.hotelName} ({data.hotelDetail.city})</p>
                    <p className="text-[10px] text-slate-600">Room: {data.hotelDetail.roomType} | Meal: {data.hotelDetail.mealPlan || 'Room Only'}</p>
                  </div>
                  <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                    <span className="font-bold text-slate-900 block text-[11px]">Dates & Confirmation</span>
                    <p className="text-xs text-slate-800 font-semibold">{formatDate(data.hotelDetail.checkInDate)} to {formatDate(data.hotelDetail.checkOutDate)}</p>
                    <p className="text-[10px] text-slate-600">Code: {data.hotelDetail.confirmationNumber || 'CONFIRMED'}</p>
                  </div>
                </div>
              )}

              {data.transportDetail && (
                <div className="border-t border-slate-200 pt-2 bg-white p-2.5 rounded-lg border border-slate-200">
                  <span className="font-bold text-slate-900 block text-[11px]">Transfer & Vehicle Information</span>
                  <div className="grid grid-cols-3 gap-2 mt-1 text-[10px]">
                    <div>
                      <span className="text-slate-400 block">Vehicle Type:</span>
                      <span className="font-semibold text-slate-800">{data.transportDetail.vehicleType}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Route:</span>
                      <span className="font-semibold text-slate-800">{data.transportDetail.route}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Pickup Time:</span>
                      <span className="font-semibold text-slate-800">{data.transportDetail.pickupDateTime}</span>
                    </div>
                  </div>
                </div>
              )}

              {data.umrahDetail && (
                <div className="border-t border-slate-200 pt-2 grid grid-cols-2 gap-3">
                  <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                    <span className="font-bold text-slate-900 block text-[11px]">Makkah Accommodation</span>
                    <p className="text-xs text-emerald-700 font-semibold">{data.umrahDetail.makkahHotel}</p>
                    <p className="text-[10px] text-slate-600">{data.umrahDetail.makkahNights} Nights | Room: {data.umrahDetail.makkahRoomType}</p>
                  </div>
                  <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                    <span className="font-bold text-slate-900 block text-[11px]">Madinah Accommodation</span>
                    <p className="text-xs text-emerald-700 font-semibold">{data.umrahDetail.madinahHotel}</p>
                    <p className="text-[10px] text-slate-600">{data.umrahDetail.madinahNights} Nights | Room: {data.umrahDetail.madinahRoomType}</p>
                  </div>
                </div>
              )}

              {data.hajjDetail && (
                <div className="border-t border-slate-200 pt-2 grid grid-cols-2 gap-3">
                  <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                    <span className="font-bold text-slate-900 block text-[11px]">Maktab & Mina Tent</span>
                    <p className="text-xs text-amber-800 font-semibold">{data.hajjDetail.maktabNumber}</p>
                    <p className="text-[10px] text-slate-600">Tent: {data.hajjDetail.tentNumberMina || 'Standard VIP'}</p>
                  </div>
                  <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                    <span className="font-bold text-slate-900 block text-[11px]">Aziziya & Hotels</span>
                    <p className="text-xs text-emerald-700 font-semibold">{data.hajjDetail.makkahHotel}</p>
                    <p className="text-[10px] text-slate-600">Aziziya: {data.hajjDetail.aziziyaBuilding || 'Executive Building'}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================================================== */}
        {/* VISA CONFIRMATION / BROCHURE / REPORT / PROFILE */}
        {/* ==================================================== */}
        {(documentType === 'visa-doc' ||
          documentType === 'visa-voucher' ||
          documentType === 'package-brochure' ||
          documentType === 'customer-profile' ||
          documentType === 'customer-statement' ||
          documentType === 'booking-details' ||
          documentType === 'report') && (
          <div>
            <div className="flex justify-between items-center bg-teal-50 border border-teal-200 rounded-xl px-4 py-2.5 mb-4">
              <div>
                <span className="text-[10px] font-bold text-teal-800 uppercase tracking-wider">
                  {documentType.includes('visa')
                    ? 'Visa Application & Confirmation Document'
                    : documentType.includes('package')
                    ? 'Official Tour & Umrah Package Brochure'
                    : documentType.includes('customer')
                    ? 'Customer Profile & Account Statement'
                    : documentType === 'booking-details'
                    ? 'Complete Booking Reservation Dossier'
                    : 'Executive Financial & Operational Report'}
                </span>
                <h2 className="text-lg font-extrabold text-slate-900">
                  {data.packageName || data.fullName || data.customerName || data.visaDetail?.country || data.title || data.bookingNumber || 'Safir Document'}
                </h2>
              </div>
              <div className="text-right text-[11px]">
                <p className="text-slate-600">Date: <span className="font-bold text-slate-900">{formatDate(new Date().toISOString())}</span></p>
                <p className="text-slate-600">Ref: <span className="font-bold text-slate-900">{data.packageCode || data.customerCode || data.bookingNumber || 'DOC-CONFIRMED'}</span></p>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 mb-4 text-[11px] space-y-3">
              {/* Customer Profile Layout */}
              {(documentType === 'customer-profile' || documentType === 'customer-statement') && (
                <div>
                  <div className="grid grid-cols-3 gap-3 mb-3">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Customer Name:</span>
                      <span className="font-bold text-slate-900 text-xs">{data.fullName}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">CNIC Number:</span>
                      <span className="font-bold text-slate-900 text-xs">{formatCNIC(data.cnic)}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Mobile Phone:</span>
                      <span className="font-bold text-slate-900 text-xs">{formatPakPhone(data.phone)}</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3 border-t border-slate-200 pt-2">
                    <div>
                      <span className="text-slate-400 block text-[10px]">City:</span>
                      <span className="font-semibold text-slate-800">{data.city}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Passport #:</span>
                      <span className="font-semibold text-slate-800">{data.passportNumber || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Account Status:</span>
                      <span className="font-bold text-emerald-700">{data.status || 'Active'}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Package Brochure Details */}
              {documentType === 'package-brochure' && (
                <div>
                  <div className="grid grid-cols-3 gap-3 mb-2">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Category:</span>
                      <span className="font-bold text-slate-900">{data.category} ({data.packageType})</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Duration:</span>
                      <span className="font-bold text-slate-900">{data.durationDays} Days</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Price Per Person:</span>
                      <span className="font-bold text-emerald-700 text-xs">{formatPKR(data.sellingPrice || 0)}</span>
                    </div>
                  </div>
                  {data.inclusions && Array.isArray(data.inclusions) && (
                    <div className="border-t border-slate-200 pt-2">
                      <span className="font-bold text-slate-700 block mb-1 text-[10px]">Package Inclusions:</span>
                      <div className="grid grid-cols-2 gap-1 text-[10px]">
                        {data.inclusions.map((inc: string, i: number) => (
                          <div key={i} className="flex items-center gap-1 text-slate-800">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                            <span>{inc}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Executive Financial Report Details */}
              {documentType === 'report' && (
                <div>
                  <div className="grid grid-cols-4 gap-3 mb-3 text-center">
                    <div className="bg-white p-2 rounded-lg border border-slate-200">
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Total Sales</span>
                      <span className="font-bold text-slate-900 text-xs">{formatPKR(data.totalRevenue || 0)}</span>
                    </div>
                    <div className="bg-white p-2 rounded-lg border border-slate-200">
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Cost of Sales</span>
                      <span className="font-bold text-slate-900 text-xs">{formatPKR(data.totalCost || 0)}</span>
                    </div>
                    <div className="bg-white p-2 rounded-lg border border-slate-200">
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Operating Expenses</span>
                      <span className="font-bold text-slate-900 text-xs">{formatPKR(data.totalOperatingExpenses || data.totalExpenses || 0)}</span>
                    </div>
                    <div className="bg-white p-2 rounded-lg border border-emerald-200">
                      <span className="text-emerald-700 block text-[9px] uppercase font-bold">Net Profit</span>
                      <span className="font-bold text-emerald-800 text-xs">{formatPKR(data.netAgencyProfit || data.netProfit || 0)}</span>
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-600 bg-white p-2 rounded border border-slate-200">
                    Official financial performance summary generated for executive audits, FBR tax filings, and DTS regulatory compliances.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Footer Terms & Signatures - Compact Single Page */}
        <div className="border-t border-slate-200 pt-3 mt-4 text-[10px] text-slate-500">
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="col-span-2">
              <p className="font-bold text-slate-700 mb-0.5 text-[10px]">Terms & Conditions:</p>
              <p className="text-[9px] leading-relaxed text-slate-500 line-clamp-2">
                {s.termsAndConditions}
              </p>
            </div>
            <div className="flex flex-col justify-end items-center text-center">
              <div className="w-28 border-b border-slate-400 mb-1"></div>
              <p className="font-bold text-slate-800 text-[10px]">Authorized Stamp & Sign</p>
              <p className="text-[9px] text-slate-400">{s.companyName}</p>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-2 flex justify-between items-center text-[9px] text-slate-400">
            <span>Generated electronically via Safir Travel Agency CRM (Pakistan)</span>
            <span>Support: {s.email} | {s.phone}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
