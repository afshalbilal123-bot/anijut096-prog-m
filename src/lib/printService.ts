import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { formatPKR, formatDate, formatCNIC, formatPakPhone } from './formatters.ts';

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

export interface CompanySettings {
  companyName: string;
  tagline?: string;
  dtsLicenseNumber?: string;
  iataNumber?: string;
  ntnNumber?: string;
  address?: string;
  city?: string;
  phone?: string;
  mobile?: string;
  email?: string;
  website?: string;
  termsAndConditions?: string;
  branding?: {
    mainLogo?: string;
    invoiceLogo?: string;
    watermarkLogo?: string;
    stampLogo?: string;
  };
  [key: string]: any;
}

const DEFAULT_SETTINGS: CompanySettings = {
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

/**
 * Robust print engine using an isolated hidden iframe.
 * Preloads fonts and images before triggering the browser's native print dialog.
 */
export async function printHtmlViaIframe(htmlContent: string, documentTitle: string = 'Document'): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      // Find or create the print frame
      let frame = document.getElementById('safir-print-iframe') as HTMLIFrameElement;
      if (frame) {
        try {
          document.body.removeChild(frame);
        } catch {
          // ignore
        }
      }

      frame = document.createElement('iframe');
      frame.id = 'safir-print-iframe';
      frame.style.position = 'fixed';
      frame.style.right = '0';
      frame.style.bottom = '0';
      frame.style.width = '0';
      frame.style.height = '0';
      frame.style.border = '0';
      frame.style.visibility = 'hidden';
      frame.setAttribute('aria-hidden', 'true');
      document.body.appendChild(frame);

      const frameDoc = frame.contentWindow?.document || frame.contentDocument;
      if (!frameDoc || !frame.contentWindow) {
        // Fallback to direct window print
        window.focus();
        window.print();
        resolve(true);
        return;
      }

      frameDoc.open();
      frameDoc.write(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${documentTitle}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <style>
    *, *::before, *::after {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    html, body {
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      color: #0f172a;
      background: #ffffff;
      font-size: 11px;
      line-height: 1.4;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    h1, h2, h3, h4, .font-heading {
      font-family: 'Outfit', sans-serif;
    }
    @page {
      size: A4 portrait;
      margin: 8mm 10mm;
    }
    @media print {
      body {
        margin: 0;
        padding: 0;
        background: #ffffff;
      }
      .no-print {
        display: none !important;
      }
      .page-sheet {
        page-break-after: avoid;
        page-break-inside: avoid;
        break-inside: avoid;
      }
    }
    .page-sheet {
      width: 100%;
      max-width: 800px;
      margin: 0 auto;
      padding: 12px;
      background: #ffffff;
    }
    /* Clean CSS Table Reset */
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 12px;
    }
    th, td {
      padding: 6px 8px;
      text-align: left;
      vertical-align: middle;
    }
    th {
      background-color: #f1f5f9;
      color: #334155;
      font-weight: 700;
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 0.03em;
      border-bottom: 1px solid #cbd5e1;
    }
    td {
      border-bottom: 1px solid #f1f5f9;
      font-size: 11px;
    }
    .text-right { text-align: right; }
    .text-center { text-align: center; }
    .font-bold { font-weight: 700; }
    .font-extrabold { font-weight: 800; }
    .font-semibold { font-weight: 600; }
    .font-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
    .text-emerald { color: #047857; }
    .text-rose { color: #be123c; }
    .text-slate { color: #475569; }
    .text-muted { color: #64748b; font-size: 10px; }
    .bg-emerald-light { background-color: #ecfdf5; border: 1px solid #a7f3d0; }
    .bg-sky-light { background-color: #f0f9ff; border: 1px solid #bae6fd; }
    .bg-slate-light { background-color: #f8fafc; border: 1px solid #e2e8f0; }
    .rounded-lg { border-radius: 8px; }
    .rounded-xl { border-radius: 12px; }
    .border { border: 1px solid #e2e8f0; }
    .border-b-2 { border-bottom: 2px solid #047857; }
    .p-3 { padding: 10px 12px; }
    .p-4 { padding: 14px 16px; }
    .mb-2 { margin-bottom: 8px; }
    .mb-3 { margin-bottom: 12px; }
    .mb-4 { margin-bottom: 16px; }
    .mt-2 { margin-top: 8px; }
    .mt-4 { margin-top: 16px; }
    .flex { display: flex; }
    .justify-between { justify-content: space-between; }
    .items-center { align-items: center; }
    .items-start { align-items: flex-start; }
    .gap-2 { gap: 8px; }
    .gap-3 { gap: 12px; }
    .gap-4 { gap: 16px; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; }
    .grid-4 { display: grid; grid-template-columns: 1fr 1fr 1fr 1fr; gap: 8px; }
    .logo-img { width: 48px; height: 48px; object-fit: contain; border-radius: 8px; border: 1px solid #e2e8f0; padding: 2px; }
    .badge { display: inline-block; padding: 2px 8px; border-radius: 9999px; font-size: 9px; font-weight: 700; text-transform: uppercase; }
    .badge-paid { background: #dcfce7; color: #166534; }
    .badge-pending { background: #ffedd5; color: #9a3412; }
    .badge-unpaid { background: #ffe4e6; color: #9f1239; }
    .badge-flight { background: #e0f2fe; color: #075985; }
    .stamp-box { width: 130px; border-bottom: 1px solid #64748b; margin-bottom: 4px; }
  </style>
</head>
<body>
  <div class="page-sheet">
    ${htmlContent}
  </div>
</body>
</html>`);
      frameDoc.close();

      // Wait for all resources (images + fonts)
      const win = frame.contentWindow;
      const triggerPrint = () => {
        try {
          win.focus();
          win.print();
          resolve(true);
        } catch (e) {
          console.error('Iframe print error, falling back to window.print()', e);
          window.focus();
          window.print();
          resolve(true);
        }
      };

      // Check if document has finished loading
      if (frameDoc.readyState === 'complete') {
        setTimeout(triggerPrint, 250);
      } else {
        frame.onload = () => {
          setTimeout(triggerPrint, 250);
        };
      }
    } catch (err) {
      console.error('Print frame creation failed', err);
      window.focus();
      window.print();
      resolve(false);
    }
  });
}

/**
 * Builds standard company header HTML for print documents
 */
function buildCompanyHeaderHtml(s: CompanySettings): string {
  const logoUrl = s.branding?.invoiceLogo || s.branding?.mainLogo || s.logoUrl || '/images/brand/logo.svg';
  return `
    <div class="flex justify-between items-start border-b-2 mb-3 pb-3">
      <div class="flex items-start gap-3">
        <img src="${logoUrl}" alt="Logo" class="logo-img" onerror="this.src='/images/brand/logo.svg'" />
        <div>
          <h1 class="font-extrabold" style="font-size: 18px; color: #0f172a; line-height: 1.1;">${s.companyName}</h1>
          <p class="font-semibold text-emerald" style="font-size: 10px; text-transform: uppercase; letter-spacing: 0.05em; margin-top: 2px;">
            ${s.tagline || 'Premier Umrah, Hajj & International Travel Management'}
          </p>
          <p class="text-slate" style="font-size: 10px; margin-top: 3px;">
            📍 ${s.address || 'Al-Hafeez Heights, Gulberg III, Lahore'} &bull; 📞 ${s.phone || '+92 42 35789120'} / ${s.mobile || '+92 300 8456789'}
          </p>
        </div>
      </div>
      <div style="text-align: right;">
        <div class="bg-slate-light p-3 rounded-lg" style="font-size: 9px; line-height: 1.5; text-align: left; display: inline-block;">
          <div><span class="text-muted">Govt. DTS Lic #:</span> <strong>${s.dtsLicenseNumber || 'DTS-LHR-4829'}</strong></div>
          <div><span class="text-muted">IATA Code:</span> <strong>${s.iataNumber || '27-3 4829 4'}</strong></div>
          <div><span class="text-muted">NTN Tax #:</span> <strong>${s.ntnNumber || '7482910-8'}</strong></div>
        </div>
      </div>
    </div>
  `;
}

/**
 * Builds standard footer terms and authorized signature block HTML
 */
function buildCompanyFooterHtml(s: CompanySettings): string {
  return `
    <div class="mt-4" style="border-top: 1px solid #cbd5e1; padding-top: 10px; font-size: 9px; color: #64748b;">
      <div class="flex justify-between items-end mb-3">
        <div style="width: 65%;">
          <p class="font-bold text-slate" style="margin-bottom: 2px;">Terms & Conditions:</p>
          <p style="line-height: 1.4;">${s.termsAndConditions || 'All tickets and vouchers are subject to airline, hotel, and government regulations. Payment must be cleared prior to ticket issuance.'}</p>
        </div>
        <div style="text-align: center; width: 30%;">
          <div class="stamp-box" style="margin: 0 auto 4px auto;"></div>
          <p class="font-bold text-slate" style="font-size: 10px;">Authorized Stamp & Sign</p>
          <p style="font-size: 8px; color: #94a3b8;">${s.companyName}</p>
        </div>
      </div>
      <div class="flex justify-between items-center" style="border-top: 1px solid #f1f5f9; padding-top: 6px; font-size: 8.5px;">
        <span>Generated electronically via Safir Travel Agency CRM (Pakistan)</span>
        <span>Support: ${s.email || 'info@safirtravels.com.pk'} | ${s.phone || '+92 42 35789120'}</span>
      </div>
    </div>
  `;
}

/**
 * Generates the clean HTML string for any of the 13 supported document types
 */
export function generateDocumentHtml(documentType: DocumentType, data: any, settings?: CompanySettings): string {
  const s = settings || DEFAULT_SETTINGS;
  const headerHtml = buildCompanyHeaderHtml(s);
  const footerHtml = buildCompanyFooterHtml(s);

  let bodyHtml = '';

  // 1. INVOICE
  if (documentType === 'invoice') {
    const statusBadgeClass = data.paymentStatus === 'Paid' ? 'badge-paid' : data.paymentStatus === 'Partially Paid' ? 'badge-pending' : 'badge-unpaid';
    const items = data.items && data.items.length > 0 ? data.items : [
      {
        description: `${data.serviceType || 'Travel'} Booking Reference #${data.bookingNumber || 'Direct'}`,
        quantity: 1,
        unitPrice: data.totalAmount || data.sellingPrice || 0,
        total: data.totalAmount || data.sellingPrice || 0
      }
    ];

    bodyHtml = `
      <div class="flex justify-between items-center bg-emerald-light rounded-xl p-3 mb-3">
        <div>
          <span class="font-bold text-emerald" style="font-size: 9px; text-transform: uppercase; letter-spacing: 0.05em;">Commercial / Tax Invoice</span>
          <h2 class="font-extrabold" style="font-size: 16px; color: #0f172a; margin-top: 1px;">${data.invoiceNumber || 'INV-001'}</h2>
        </div>
        <div class="text-right" style="font-size: 10px;">
          <div><span class="text-muted">Issue Date:</span> <strong>${formatDate(data.date || new Date().toISOString())}</strong></div>
          <div><span class="text-muted">Due Date:</span> <strong>${formatDate(data.dueDate || data.date || new Date().toISOString())}</strong></div>
          <div><span class="text-muted">Status:</span> <span class="badge ${statusBadgeClass}">${data.paymentStatus || 'Pending'}</span></div>
        </div>
      </div>

      <div class="grid-2 bg-slate-light rounded-xl p-3 mb-3" style="font-size: 10.5px;">
        <div>
          <p class="text-muted font-bold" style="text-transform: uppercase; font-size: 8.5px; margin-bottom: 2px;">Billed To Customer</p>
          <p class="font-bold" style="font-size: 12px; color: #0f172a;">${data.customerName || 'Valued Customer'}</p>
          ${data.customerPhone ? `<div><span class="text-muted">Phone:</span> ${formatPakPhone(data.customerPhone)}</div>` : ''}
          ${data.customerCnic ? `<div><span class="text-muted">CNIC:</span> ${formatCNIC(data.customerCnic)}</div>` : ''}
          ${data.customerPassport ? `<div><span class="text-muted">Passport:</span> ${data.customerPassport}</div>` : ''}
          ${data.customerAddress ? `<div><span class="text-muted">Address:</span> ${data.customerAddress}</div>` : ''}
        </div>
        <div>
          <p class="text-muted font-bold" style="text-transform: uppercase; font-size: 8.5px; margin-bottom: 2px;">Service & Reference</p>
          <div><span class="text-muted">Booking #:</span> <strong>${data.bookingNumber || 'Direct Service'}</strong></div>
          <div><span class="text-muted">Service Type:</span> <strong>${data.serviceType || 'Travel Package'}</strong></div>
          <div><span class="text-muted">Payment Mode:</span> ${data.paymentMethod || 'Bank / Online / Cash'}</div>
          <div><span class="text-muted">Issued By:</span> ${data.createdBy || 'Safir Operations Desk'}</div>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th style="width: 25px;">#</th>
            <th>Description & Service Details</th>
            <th class="text-center" style="width: 45px;">Qty</th>
            <th class="text-right" style="width: 100px;">Unit Rate</th>
            <th class="text-right" style="width: 110px;">Total (PKR)</th>
          </tr>
        </thead>
        <tbody>
          ${items.map((item: any, idx: number) => `
            <tr>
              <td class="text-muted">${idx + 1}</td>
              <td class="font-semibold">${item.description}</td>
              <td class="text-center">${item.quantity || 1}</td>
              <td class="text-right">${formatPKR(item.unitPrice || item.rate || 0)}</td>
              <td class="text-right font-bold">${formatPKR(item.total || ((item.quantity || 1) * (item.unitPrice || 0)))}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      <div class="grid-2 mb-3">
        <div class="bg-emerald-light rounded-xl p-3" style="font-size: 9.5px;">
          <p class="font-bold text-emerald" style="margin-bottom: 3px;">Official Bank Account (Pakistan):</p>
          <div>Bank: <strong>Meezan Bank Limited</strong></div>
          <div>Title: <strong>${s.companyName}</strong></div>
          <div>IBAN: <span class="font-mono font-bold">PK65MEZN0002010103948291</span></div>
          <div>Easypaisa / JazzCash: <strong>0300-8456789</strong></div>
        </div>
        <div style="padding-left: 12px; font-size: 11px;">
          <div class="flex justify-between mb-2">
            <span class="text-slate">Subtotal:</span>
            <span class="font-semibold">${formatPKR(data.subtotal || data.totalAmount || 0)}</span>
          </div>
          ${data.discount > 0 ? `
            <div class="flex justify-between text-rose mb-2">
              <span>Discount:</span>
              <span>- ${formatPKR(data.discount)}</span>
            </div>
          ` : ''}
          ${data.taxAmount > 0 ? `
            <div class="flex justify-between text-slate mb-2">
              <span>Tax / GST:</span>
              <span>${formatPKR(data.taxAmount)}</span>
            </div>
          ` : ''}
          <div class="flex justify-between font-bold" style="border-top: 1px solid #cbd5e1; padding-top: 4px; font-size: 12px; color: #047857;">
            <span>Total Invoiced:</span>
            <span>${formatPKR(data.totalAmount || 0)}</span>
          </div>
          <div class="flex justify-between font-semibold" style="margin-top: 3px;">
            <span>Amount Paid:</span>
            <span>${formatPKR(data.paidAmount || 0)}</span>
          </div>
          <div class="flex justify-between font-bold text-rose" style="border-top: 1px dashed #cbd5e1; padding-top: 3px; margin-top: 3px;">
            <span>Balance Due:</span>
            <span>${formatPKR(data.remainingAmount !== undefined ? data.remainingAmount : Math.max(0, (data.totalAmount || 0) - (data.paidAmount || 0)))}</span>
          </div>
        </div>
      </div>
    `;
  }

  // 2. RECEIPT
  else if (documentType === 'receipt') {
    bodyHtml = `
      <div class="flex justify-between items-center bg-sky-light rounded-xl p-3 mb-3">
        <div>
          <span class="font-bold" style="color: #0369a1; font-size: 9px; text-transform: uppercase;">Official Payment Receipt</span>
          <h2 class="font-extrabold" style="font-size: 16px; color: #0f172a; margin-top: 1px;">${data.receiptNumber || 'REC-001'}</h2>
        </div>
        <div class="text-right" style="font-size: 10px;">
          <div><span class="text-muted">Date Received:</span> <strong>${formatDate(data.date || new Date().toISOString())}</strong></div>
          <div><span class="text-muted">Recorded By:</span> <strong>${data.receivedBy || data.recordedBy || 'Accounts Desk'}</strong></div>
        </div>
      </div>

      <div class="bg-slate-light rounded-xl p-4 mb-3" style="font-size: 11px; line-height: 1.6;">
        <div class="grid-2 mb-3">
          <div>
            <span class="text-muted block" style="font-size: 9px; text-transform: uppercase;">Received With Thanks From:</span>
            <span class="font-bold" style="font-size: 13px; color: #0f172a;">${data.customerName || 'Valued Client'}</span>
          </div>
          <div>
            <span class="text-muted block" style="font-size: 9px; text-transform: uppercase;">Against Booking / Service:</span>
            <span class="font-bold" style="font-size: 12px; color: #0f172a;">${data.bookingNumber || 'Direct'} (${data.serviceType || 'Travel Services'})</span>
          </div>
        </div>
        <div class="grid-3" style="border-top: 1px solid #e2e8f0; padding-top: 8px; font-size: 10px;">
          <div><span class="text-muted block">Payment Method:</span> <strong>${data.paymentMethod || 'Cash'}</strong></div>
          <div><span class="text-muted block">Bank / Account:</span> <strong>${data.companyBankAccountName || 'Counter Cash'}</strong></div>
          <div><span class="text-muted block">TRX Reference:</span> <strong class="font-mono">${data.transactionReference || 'N/A'}</strong></div>
        </div>
      </div>

      <div style="background-color: #047857; color: #ffffff; border-radius: 12px; padding: 14px; text-align: center; margin-bottom: 14px;">
        <span style="font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #a7f3d0; display: block; margin-bottom: 2px;">Amount Received in Cleared Funds</span>
        <div class="font-extrabold" style="font-size: 24px;">${formatPKR(data.amountPaid || data.amount || 0)}</div>
      </div>

      <div class="grid-3 border rounded-xl p-3 text-center mb-3" style="font-size: 10.5px;">
        <div>
          <span class="text-muted block" style="font-size: 9px;">Total Booking Value</span>
          <span class="font-bold" style="font-size: 12px;">${formatPKR(data.totalBookingAmount || data.amountPaid || data.amount || 0)}</span>
        </div>
        <div>
          <span class="text-muted block" style="font-size: 9px;">Total Paid to Date</span>
          <span class="font-bold text-emerald" style="font-size: 12px;">${formatPKR(data.totalPaidToDate || data.amountPaid || data.amount || 0)}</span>
        </div>
        <div>
          <span class="text-muted block" style="font-size: 9px;">Remaining Balance</span>
          <span class="font-bold text-rose" style="font-size: 12px;">${formatPKR(data.remainingBalance || 0)}</span>
        </div>
      </div>
    `;
  }

  // 3. SALARY SLIP / PAYROLL SLIP
  else if (documentType === 'salary-slip' || documentType === 'payroll-slip') {
    const basicSalary = data.basicSalary || data.baseSalary || 0;
    const allowances = (data.houseRentAllowance || 0) + (data.medicalAllowance || 0) + (data.transportAllowance || 0) + (data.bonusAllowance || data.commissions || 0);
    const gross = basicSalary + allowances;
    const deductions = data.totalDeductions || (data.incomeTaxDeduction || 0) + (data.absenceDeduction || 0) + (data.loanDeduction || 0) + (data.otherDeduction || data.deductions || 0);
    const netSalary = data.netSalary || (gross - deductions);

    bodyHtml = `
      <div class="flex justify-between items-center bg-slate-light rounded-xl p-3 mb-3">
        <div>
          <span class="font-bold text-emerald" style="font-size: 9px; text-transform: uppercase;">Staff Monthly Salary Slip</span>
          <h2 class="font-extrabold" style="font-size: 16px; color: #0f172a; margin-top: 1px;">${data.slipNumber || `SLP-${data.id || '001'}`}</h2>
        </div>
        <div class="text-right" style="font-size: 10px;">
          <div><span class="text-muted">Salary Month:</span> <strong>${data.month || 'Current'} ${data.year || ''}</strong></div>
          <div><span class="text-muted">Payment Date:</span> <strong>${formatDate(data.paymentDate || data.createdAt || new Date().toISOString())}</strong></div>
        </div>
      </div>

      <div class="grid-2 bg-slate-light rounded-xl p-3 mb-3" style="font-size: 10.5px;">
        <div>
          <span class="text-muted block" style="font-size: 8.5px; font-weight: 700; text-transform: uppercase;">Employee Details</span>
          <p class="font-bold" style="font-size: 12px; color: #0f172a;">${data.staffName}</p>
          <div><span class="text-muted">Designation:</span> <strong>${data.designation || data.staffRole || 'Consultant'}</strong></div>
          <div><span class="text-muted">Department:</span> ${data.department || 'Operations'}</div>
        </div>
        <div>
          <span class="text-muted block" style="font-size: 8.5px; font-weight: 700; text-transform: uppercase;">Disbursement Info</span>
          <div><span class="text-muted">Payment Method:</span> ${data.paymentMethod || 'Bank Transfer (Meezan Bank)'}</div>
          <div><span class="text-muted">Status:</span> <span class="badge badge-paid">${data.status || 'Paid'}</span></div>
          <div><span class="text-muted">Prepared By:</span> ${data.generatedBy || 'Safir HR & Accounts'}</div>
        </div>
      </div>

      <div class="grid-2 mb-3">
        <div class="border rounded-xl" style="overflow: hidden;">
          <div style="background-color: #dcfce7; color: #166534; padding: 6px 10px; font-weight: 700; font-size: 10px; text-transform: uppercase;">
            Earnings & Allowances
          </div>
          <div style="padding: 8px 10px; font-size: 10.5px; line-height: 1.6;">
            <div class="flex justify-between"><span>Base Salary:</span> <strong>${formatPKR(basicSalary)}</strong></div>
            <div class="flex justify-between"><span>House Rent:</span> <span>${formatPKR(data.houseRentAllowance || 0)}</span></div>
            <div class="flex justify-between"><span>Medical & Transport:</span> <span>${formatPKR((data.medicalAllowance || 0) + (data.transportAllowance || 0))}</span></div>
            <div class="flex justify-between text-emerald"><span>Sales Commission:</span> <span>${formatPKR(data.bonusAllowance || data.commissions || 0)}</span></div>
            <div class="flex justify-between font-bold" style="border-top: 1px solid #dcfce7; padding-top: 4px; margin-top: 4px; color: #166534;">
              <span>Gross Earnings:</span>
              <span>${formatPKR(gross)}</span>
            </div>
          </div>
        </div>

        <div class="border rounded-xl" style="overflow: hidden;">
          <div style="background-color: #ffe4e6; color: #9f1239; padding: 6px 10px; font-weight: 700; font-size: 10px; text-transform: uppercase;">
            Deductions
          </div>
          <div style="padding: 8px 10px; font-size: 10.5px; line-height: 1.6;">
            <div class="flex justify-between"><span>Income Tax (FBR):</span> <span>${formatPKR(data.incomeTaxDeduction || 0)}</span></div>
            <div class="flex justify-between"><span>Leaves / Absence:</span> <span>${formatPKR(data.absenceDeduction || 0)}</span></div>
            <div class="flex justify-between"><span>Advance / Loan:</span> <span>${formatPKR(data.loanDeduction || 0)}</span></div>
            <div class="flex justify-between"><span>Other Deductions:</span> <span>${formatPKR(data.otherDeduction || data.deductions || 0)}</span></div>
            <div class="flex justify-between font-bold text-rose" style="border-top: 1px solid #ffe4e6; padding-top: 4px; margin-top: 4px;">
              <span>Total Deductions:</span>
              <span>${formatPKR(deductions)}</span>
            </div>
          </div>
        </div>
      </div>

      <div style="background-color: #0f172a; color: #ffffff; border-radius: 12px; padding: 12px 16px; display: flex; justify-content: space-between; items-center: center; margin-bottom: 12px;">
        <div>
          <span style="font-size: 9px; font-weight: 700; text-transform: uppercase; color: #94a3b8; display: block;">Net Salary Disbursed</span>
          <span style="font-size: 10px; color: #cbd5e1;">Credited to employee bank account</span>
        </div>
        <div class="font-extrabold text-emerald" style="font-size: 20px; color: #34d399;">
          ${formatPKR(netSalary)}
        </div>
      </div>
    `;
  }

  // 4. FLIGHT TICKET / E-TICKET
  else if (documentType === 'flight-ticket' || documentType === 'flight-voucher') {
    const pnr = data.flightDetail?.pnr || data.pnr || 'CONFIRMED';
    const passengers = data.passengers && data.passengers.length > 0 ? data.passengers : [
      { fullName: data.customerName || 'Lead Passenger', passportNumber: data.customerPassport || 'Verified', passengerType: 'Adult' }
    ];

    bodyHtml = `
      <div class="flex justify-between items-center bg-sky-light rounded-xl p-3 mb-3">
        <div>
          <span class="font-bold" style="color: #0369a1; font-size: 9px; text-transform: uppercase;">Electronic Flight Ticket & Travel Confirmation</span>
          <h2 class="font-extrabold" style="font-size: 16px; color: #0f172a; margin-top: 1px;">PNR: ${pnr}</h2>
        </div>
        <div class="text-right" style="font-size: 10px;">
          <div><span class="text-muted">Booking #:</span> <strong>${data.bookingNumber || 'Direct'}</strong></div>
          <div><span class="text-muted">Airline:</span> <strong>${data.flightDetail?.airline || 'PIA / Saudia / Emirates'}</strong></div>
        </div>
      </div>

      <div class="bg-slate-light rounded-xl p-3 mb-3" style="font-size: 10.5px;">
        <span class="text-muted font-bold block" style="font-size: 8.5px; text-transform: uppercase; margin-bottom: 4px;">Passenger Manifest</span>
        ${passengers.map((p: any, i: number) => `
          <div class="flex justify-between py-1" style="border-bottom: 1px solid #e2e8f0;">
            <span class="font-bold">${i + 1}. ${p.title || ''} ${p.fullName} (${p.passengerType || 'Adult'})</span>
            <span class="text-slate">Passport: <strong>${p.passportNumber || 'N/A'}</strong> | Ticket: ELECTRONIC</span>
          </div>
        `).join('')}
      </div>

      <div class="border rounded-xl p-4 mb-3" style="font-size: 11px;">
        <div class="flex justify-between items-center pb-2 mb-2" style="border-bottom: 1px solid #f1f5f9;">
          <span class="font-bold" style="font-size: 12px;">Flight Sector: ${data.flightDetail?.flightNumber || 'Direct Flight'}</span>
          <span class="badge badge-flight">${data.flightDetail?.cabinClass || 'Economy'} (${data.flightDetail?.baggageAllowance || '30 KG'})</span>
        </div>

        <div class="grid-3 text-center" style="align-items: center; padding: 10px 0;">
          <div style="text-align: left;">
            <span class="text-muted block" style="font-size: 9px;">Departure</span>
            <strong style="font-size: 13px; display: block;">${data.flightDetail?.departureAirport || 'Lahore (LHE)'}</strong>
            <span class="text-emerald font-semibold">${data.flightDetail?.departureDateTime || formatDate(data.travelDate)}</span>
          </div>
          <div>
            <span style="font-size: 9px; color: #64748b;">✈ Non-Stop Flight</span>
            <div style="height: 2px; background: #cbd5e1; margin: 4px 10px; position: relative;"></div>
          </div>
          <div style="text-align: right;">
            <span class="text-muted block" style="font-size: 9px;">Arrival</span>
            <strong style="font-size: 13px; display: block;">${data.flightDetail?.arrivalAirport || 'Jeddah (JED)'}</strong>
            <span class="text-emerald font-semibold">${data.flightDetail?.arrivalDateTime || formatDate(data.travelDate)}</span>
          </div>
        </div>

        ${data.flightDetail?.returnFlightNumber ? `
          <div style="border-top: 1px solid #f1f5f9; padding-top: 8px; margin-top: 8px;">
            <div class="font-bold mb-2">Return Sector: ${data.flightDetail.returnFlightNumber}</div>
            <div class="grid-3 text-center" style="align-items: center;">
              <div style="text-align: left;">
                <strong style="font-size: 12px; display: block;">${data.flightDetail.returnDepartureAirport}</strong>
                <span class="text-emerald" style="font-size: 10px;">${data.flightDetail.returnDepartureDateTime}</span>
              </div>
              <div style="font-size: 9px; color: #64748b;">✈ Return Flight</div>
              <div style="text-align: right;">
                <strong style="font-size: 12px; display: block;">${data.flightDetail.returnArrivalAirport}</strong>
                <span class="text-emerald" style="font-size: 10px;">${data.flightDetail.returnArrivalDateTime}</span>
              </div>
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  // 5. HOTEL / UMRAH / HAJJ / TRANSPORT / VISA / GENERIC VOUCHERS
  else {
    const isHotel = documentType === 'hotel-voucher' || data.serviceType === 'Hotel';
    const isUmrah = documentType === 'umrah-voucher' || data.serviceType === 'Umrah';
    const isHajj = documentType === 'hajj-voucher' || data.serviceType === 'Hajj';
    const isTransport = documentType === 'transport-voucher' || data.serviceType === 'Transport';
    const isVisa = documentType === 'visa-doc' || documentType === 'visa-voucher' || data.serviceType === 'Visa';
    const isPackage = documentType === 'package-brochure' || documentType === 'package-voucher';
    const isReport = documentType === 'report';
    const isCustomer = documentType === 'customer-profile' || documentType === 'customer-statement';

    const voucherTitle = isHotel ? 'Official Hotel Accommodation Voucher'
      : isUmrah ? 'Official Umrah Pilgrim Service Voucher'
      : isHajj ? 'Official Hajj Pilgrim Service Voucher'
      : isTransport ? 'Official Saudi Ground Transport Voucher'
      : isVisa ? 'Official Visa Confirmation & Dossier'
      : isPackage ? 'Tour & Umrah Package Brochure'
      : isReport ? 'Financial & Operational Executive Summary'
      : isCustomer ? 'Customer Account Statement & Profile'
      : 'Official Travel Service Voucher';

    const voucherNumber = data.voucherNumber || `VCH-${data.bookingNumber || data.id || 'CONFIRMED'}`;

    bodyHtml = `
      <div class="flex justify-between items-center bg-emerald-light rounded-xl p-3 mb-3">
        <div>
          <span class="font-bold text-emerald" style="font-size: 9px; text-transform: uppercase;">${voucherTitle}</span>
          <h2 class="font-extrabold" style="font-size: 16px; color: #0f172a; margin-top: 1px;">
            ${isCustomer ? data.fullName : isPackage ? data.packageName : isReport ? 'Executive Financial Summary' : voucherNumber}
          </h2>
        </div>
        <div class="text-right" style="font-size: 10px;">
          <div><span class="text-muted">Date:</span> <strong>${formatDate(data.travelDate || data.issueDate || new Date().toISOString())}</strong></div>
          <div><span class="text-muted">Ref #:</span> <strong>${data.bookingNumber || data.customerCode || data.packageCode || 'CONFIRMED'}</strong></div>
        </div>
      </div>

      <div class="bg-slate-light rounded-xl p-3.5 mb-3" style="font-size: 10.5px; line-height: 1.5;">
        ${!isReport ? `
          <div class="grid-2 mb-2">
            <div>
              <span class="text-muted font-bold block" style="font-size: 8.5px; text-transform: uppercase;">Guest / Pilgrim / Client</span>
              <p class="font-bold" style="font-size: 12px; color: #0f172a;">${data.customerName || data.fullName || 'Valued Customer'}</p>
              ${data.customerPhone || data.phone ? `<div><span class="text-muted">Contact:</span> ${formatPakPhone(data.customerPhone || data.phone)}</div>` : ''}
              ${data.customerCnic || data.cnic ? `<div><span class="text-muted">CNIC:</span> ${formatCNIC(data.customerCnic || data.cnic)}</div>` : ''}
            </div>
            <div>
              <span class="text-muted font-bold block" style="font-size: 8.5px; text-transform: uppercase;">Category & Provider</span>
              <div><span class="text-muted">Service:</span> <strong class="text-emerald">${data.serviceType || data.voucherType || data.category || 'Travel Services'}</strong></div>
              <div><span class="text-muted">Supplier:</span> ${data.supplierName || 'Safir Operations Desk'}</div>
              <div><span class="text-muted">Pax Count:</span> ${data.passengersCount || 1} Person(s)</div>
            </div>
          </div>
        ` : ''}

        ${data.serviceDetails ? `
          <div style="border-top: 1px solid #e2e8f0; padding-top: 6px; margin-top: 6px;">
            <span class="font-bold text-slate block" style="font-size: 9px; margin-bottom: 2px;">Service Details & Inclusions:</span>
            <div style="background: #ffffff; padding: 6px 10px; border-radius: 6px; border: 1px solid #e2e8f0;">
              ${data.serviceDetails}
            </div>
          </div>
        ` : ''}

        ${data.hotelDetail ? `
          <div class="grid-2" style="border-top: 1px solid #e2e8f0; padding-top: 8px; margin-top: 6px;">
            <div style="background: #ffffff; padding: 8px; border-radius: 8px; border: 1px solid #e2e8f0;">
              <strong style="font-size: 11px; display: block;">Hotel: ${data.hotelDetail.hotelName}</strong>
              <div class="text-emerald font-semibold">${data.hotelDetail.city || 'Saudi Arabia'}</div>
              <div>Room: ${data.hotelDetail.roomType} | Meal: ${data.hotelDetail.mealPlan || 'Room Only'}</div>
            </div>
            <div style="background: #ffffff; padding: 8px; border-radius: 8px; border: 1px solid #e2e8f0;">
              <strong style="font-size: 11px; display: block;">Stay Dates:</strong>
              <div>${formatDate(data.hotelDetail.checkInDate)} to ${formatDate(data.hotelDetail.checkOutDate)}</div>
              <div>Confirmation Code: <strong>${data.hotelDetail.confirmationNumber || 'CONFIRMED'}</strong></div>
            </div>
          </div>
        ` : ''}

        ${data.umrahDetail ? `
          <div class="grid-2" style="border-top: 1px solid #e2e8f0; padding-top: 8px; margin-top: 6px;">
            <div style="background: #ffffff; padding: 8px; border-radius: 8px; border: 1px solid #e2e8f0;">
              <strong style="font-size: 11px; color: #047857; display: block;">Makkah Hotel: ${data.umrahDetail.makkahHotel}</strong>
              <div>${data.umrahDetail.makkahNights} Nights &bull; Room: ${data.umrahDetail.makkahRoomType}</div>
            </div>
            <div style="background: #ffffff; padding: 8px; border-radius: 8px; border: 1px solid #e2e8f0;">
              <strong style="font-size: 11px; color: #047857; display: block;">Madinah Hotel: ${data.umrahDetail.madinahHotel}</strong>
              <div>${data.umrahDetail.madinahNights} Nights &bull; Room: ${data.umrahDetail.madinahRoomType}</div>
            </div>
          </div>
        ` : ''}

        ${data.hajjDetail ? `
          <div class="grid-2" style="border-top: 1px solid #e2e8f0; padding-top: 8px; margin-top: 6px;">
            <div style="background: #ffffff; padding: 8px; border-radius: 8px; border: 1px solid #e2e8f0;">
              <strong style="font-size: 11px; color: #b45309; display: block;">Maktab & Camp:</strong>
              <div>Maktab #${data.hajjDetail.maktabNumber} &bull; Mina Tent: ${data.hajjDetail.tentNumberMina || 'Standard VIP'}</div>
            </div>
            <div style="background: #ffffff; padding: 8px; border-radius: 8px; border: 1px solid #e2e8f0;">
              <strong style="font-size: 11px; color: #047857; display: block;">Buildings & Hotels:</strong>
              <div>${data.hajjDetail.makkahHotel} &bull; Aziziya: ${data.hajjDetail.aziziyaBuilding}</div>
            </div>
          </div>
        ` : ''}

        ${data.transportDetail ? `
          <div style="border-top: 1px solid #e2e8f0; padding-top: 8px; margin-top: 6px; background: #ffffff; padding: 8px; border-radius: 8px; border: 1px solid #e2e8f0;">
            <strong style="font-size: 11px; display: block; margin-bottom: 2px;">Transport & Transfers:</strong>
            <div class="grid-3" style="font-size: 10px;">
              <div>Vehicle: <strong>${data.transportDetail.vehicleType}</strong></div>
              <div>Route: <strong>${data.transportDetail.route}</strong></div>
              <div>Pickup: <strong>${data.transportDetail.pickupDateTime}</strong></div>
            </div>
          </div>
        ` : ''}

        ${data.visaDetail ? `
          <div style="border-top: 1px solid #e2e8f0; padding-top: 8px; margin-top: 6px; background: #ffffff; padding: 8px; border-radius: 8px; border: 1px solid #e2e8f0;">
            <strong style="font-size: 11px; display: block; margin-bottom: 2px;">Visa Application Info:</strong>
            <div class="grid-3" style="font-size: 10px;">
              <div>Country: <strong>${data.visaDetail.country}</strong></div>
              <div>Type: <strong>${data.visaDetail.visaType}</strong></div>
              <div>Status: <span class="badge badge-paid">${data.status || 'Issued'}</span></div>
            </div>
          </div>
        ` : ''}

        ${isReport ? `
          <div class="grid-4 text-center mb-3">
            <div style="background: #ffffff; padding: 8px; border-radius: 8px; border: 1px solid #e2e8f0;">
              <span class="text-muted font-bold block" style="font-size: 8.5px;">TOTAL SALES</span>
              <strong style="font-size: 12px;">${formatPKR(data.totalRevenue || 0)}</strong>
            </div>
            <div style="background: #ffffff; padding: 8px; border-radius: 8px; border: 1px solid #e2e8f0;">
              <span class="text-muted font-bold block" style="font-size: 8.5px;">COST OF SALES</span>
              <strong style="font-size: 12px;">${formatPKR(data.totalCost || 0)}</strong>
            </div>
            <div style="background: #ffffff; padding: 8px; border-radius: 8px; border: 1px solid #e2e8f0;">
              <span class="text-muted font-bold block" style="font-size: 8.5px;">EXPENSES</span>
              <strong style="font-size: 12px;">${formatPKR(data.totalOperatingExpenses || data.totalExpenses || 0)}</strong>
            </div>
            <div style="background: #ffffff; padding: 8px; border-radius: 8px; border: 1px solid #a7f3d0;">
              <span class="text-emerald font-bold block" style="font-size: 8.5px;">NET PROFIT</span>
              <strong class="text-emerald" style="font-size: 12px;">${formatPKR(data.netAgencyProfit || data.netProfit || 0)}</strong>
            </div>
          </div>
          <p style="font-size: 9.5px; color: #64748b; background: #ffffff; padding: 6px 10px; border-radius: 6px; border: 1px solid #e2e8f0;">
            Official financial performance summary generated for executive audits, FBR tax filings, and DTS regulatory compliances.
          </p>
        ` : ''}
      </div>
    `;
  }

  return `${headerHtml}${bodyHtml}${footerHtml}`;
}

/**
 * Universal one-click direct print function that works anywhere in the application.
 */
export async function printDocument(documentType: DocumentType, data: any, settings?: CompanySettings): Promise<boolean> {
  const s = settings || DEFAULT_SETTINGS;
  const html = generateDocumentHtml(documentType, data, s);
  const title = `${documentType.toUpperCase()}-${data.invoiceNumber || data.receiptNumber || data.slipNumber || data.voucherNumber || data.bookingNumber || data.customerCode || 'DOC'}`;
  return printHtmlViaIframe(html, title);
}

/**
 * Single-Sheet PDF Downloader using html2canvas & jsPDF
 */
export async function downloadDocumentPdf(targetElement: HTMLElement, filename: string): Promise<void> {
  try {
    const canvas = await html2canvas(targetElement, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff'
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const pageWidth = 210;
    const pageHeight = 297;
    const margin = 8;
    const printableWidth = pageWidth - margin * 2;
    const printableHeight = (canvas.height * printableWidth) / canvas.width;

    // Render strictly on single A4 sheet
    pdf.addImage(imgData, 'PNG', margin, margin, printableWidth, Math.min(printableHeight, pageHeight - margin * 2));
    pdf.save(filename.endsWith('.pdf') ? filename : `${filename}.pdf`);
  } catch (error) {
    console.error('PDF generation error, falling back to print', error);
    window.print();
  }
}
