const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const inrWholeFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const qtyFormatter = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 1,
});

export function rupees(v) {
  return inrFormatter.format(Number(v) || 0);
}

export function rupeesWhole(v) {
  return inrWholeFormatter.format(Number(v) || 0);
}

export function kg(v) {
  return `${qtyFormatter.format(Number(v) || 0)} kg`;
}

export function formatDate(ts) {
  if (!ts || ts <= 0) return '—';
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(ts));
}

export function formatDateTime(ts) {
  if (!ts || ts <= 0) return '—';
  const d = new Date(ts);
  const datePart = new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(d);
  const timePart = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(d);
  return `${datePart}, ${timePart}`;
}

/**
 * Today's date as YYYY-MM-DD in the user's own time zone, for file names.
 * (toISOString() is UTC, which in India is still "yesterday" until 5:30 AM.)
 */
export function localDateStamp(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function capitalize(s) {
  if (!s) return '';
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function initials(name) {
  if (!name || !name.trim()) return '?';
  const parts = name.trim().split(/\s+/);
  let out = parts[0].charAt(0);
  if (parts.length > 1) out += parts[parts.length - 1].charAt(0);
  return out.toUpperCase();
}

export function isEmail(s) {
  return typeof s === 'string' && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s.trim());
}

export function parseDouble(s) {
  const n = Number.parseFloat(String(s ?? '').trim());
  return Number.isFinite(n) ? n : 0;
}

export function sanitizeDecimalInput(value) {
  if (value === '') return '';
  return /^\d{0,7}(\.\d{0,2})?$/.test(value) ? value : null;
}

export function sanitizeIntegerInput(value, maxDigits = 10) {
  if (value === '') return '';
  const re = new RegExp(`^\\d{0,${maxDigits}}$`);
  return re.test(value) ? value : null;
}

export function csvCell(value) {
  const s = value == null ? '' : String(value);
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replaceAll('"', '""')}"`;
  }
  return s;
}

export function downloadCsv(filename, headers, rows) {
  const lines = [
    headers.map(csvCell).join(','),
    ...rows.map((row) => row.map(csvCell).join(',')),
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export function firstName(fullName) {
  if (!fullName || !fullName.trim()) return 'User';
  return fullName.trim().split(/\s+/)[0];
}
