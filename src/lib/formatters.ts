// Pakistani Currency, Date, Phone and Text Formatters

export function formatPKR(amount: number | string | undefined | null): string {
  if (amount === undefined || amount === null || isNaN(Number(amount))) return 'PKR 0';
  const num = Number(amount);
  return `PKR ${num.toLocaleString('en-PK')}`;
}

export function formatDate(dateString: string | undefined | null): string {
  if (!dateString) return '-';
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  } catch {
    return dateString;
  }
}

export function formatDateTime(dateTimeString: string | undefined | null): string {
  if (!dateTimeString) return '-';
  try {
    const d = new Date(dateTimeString);
    if (isNaN(d.getTime())) return dateTimeString;
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    let hours = d.getHours();
    const minutes = String(d.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // 0 should be 12
    const strHours = String(hours).padStart(2, '0');
    return `${day}/${month}/${year} ${strHours}:${minutes} ${ampm}`;
  } catch {
    return dateTimeString;
  }
}

export function formatCNIC(cnic: string | undefined | null): string {
  if (!cnic) return '-';
  const cleaned = cnic.replace(/[^0-9]/g, '');
  if (cleaned.length === 13) {
    return `${cleaned.slice(0, 5)}-${cleaned.slice(5, 12)}-${cleaned.slice(12)}`;
  }
  return cnic;
}

export function formatPakPhone(phone: string | undefined | null): string {
  if (!phone) return '-';
  const cleaned = phone.replace(/[^0-9]/g, '');
  if (cleaned.startsWith('92') && cleaned.length === 12) {
    return `+92 ${cleaned.slice(2, 5)} ${cleaned.slice(5)}`;
  }
  if (cleaned.startsWith('03') && cleaned.length === 11) {
    return `${cleaned.slice(0, 4)}-${cleaned.slice(4)}`;
  }
  return phone;
}

export function sanitizeWhatsAppNumber(phone: string | undefined | null): string {
  if (!phone) return '';
  let cleaned = phone.replace(/[^0-9]/g, '');
  if (cleaned.startsWith('03')) {
    cleaned = '92' + cleaned.substring(1);
  }
  if (!cleaned.startsWith('92') && cleaned.length === 10) {
    cleaned = '92' + cleaned;
  }
  return cleaned;
}

export function getWhatsAppUrl(phone: string, message: string): string {
  const cleanNumber = sanitizeWhatsAppNumber(phone);
  const encodedMsg = encodeURIComponent(message);
  return `https://wa.me/${cleanNumber}?text=${encodedMsg}`;
}

export function getStatusBadgeClass(status: string): string {
  switch (status?.toLowerCase()) {
    case 'confirmed':
    case 'approved':
    case 'completed':
    case 'paid':
    case 'ticketed':
    case 'active':
    case 'issued':
    case 'recovered':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'inquiry':
    case 'pending':
    case 'draft':
    case 'upcoming':
    case 'processing':
    case 'contacted':
    case 'in progress':
      return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'reserved':
    case 'submitted':
    case 'partially paid':
    case 'promised':
      return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'overdue':
    case 'rejected':
    case 'cancelled':
    case 'unpaid':
    case 'sold out':
    case 'disputed':
      return 'bg-rose-50 text-rose-700 border-rose-200';
    default:
      return 'bg-slate-50 text-slate-700 border-slate-200';
  }
}

export function getServiceColorClass(service: string): string {
  switch (service?.toLowerCase()) {
    case 'umrah':
      return 'text-emerald-700 bg-emerald-50 border-emerald-200';
    case 'hajj':
      return 'text-amber-800 bg-amber-50 border-amber-200';
    case 'flight':
      return 'text-sky-700 bg-sky-50 border-sky-200';
    case 'hotel':
      return 'text-indigo-700 bg-indigo-50 border-indigo-200';
    case 'visa':
      return 'text-purple-700 bg-purple-50 border-purple-200';
    case 'transport':
      return 'text-teal-700 bg-teal-50 border-teal-200';
    case 'tour package':
      return 'text-orange-700 bg-orange-50 border-orange-200';
    default:
      return 'text-slate-700 bg-slate-50 border-slate-200';
  }
}
