import { jsPDF } from 'jspdf';
import { localDateStamp } from '../utils/format';

/**
 * Generates and downloads a Farmer Supply Invoice PDF matching the JavaFX iText layout.
 * Uses "Rs." because built-in PDF Helvetica lacks the Unicode rupee glyph.
 */
export function generateInvoicePdf({ name, email, address, type, material, quantity, rate, total }) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const marginX = 50;
  const contentWidth = pageWidth - marginX * 2;
  let y = 70;

  // Header
  doc.setFillColor(26, 37, 47);
  doc.rect(marginX, y, contentWidth, 56, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('Digital Vyapari', pageWidth / 2, y + 36, { align: 'center' });
  y += 56;

  // Sub-header
  doc.setFillColor(39, 174, 96);
  doc.rect(marginX, y, contentWidth, 28, 'F');
  doc.setFontSize(11);
  doc.text('FARMER SUPPLY INVOICE', pageWidth / 2, y + 18, { align: 'center' });
  y += 52;

  // Meta row
  const invoiceNo = `INV-${Date.now()}`;
  const invoiceDate = new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  doc.setTextColor(44, 62, 80);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(`Invoice No: ${invoiceNo}`, marginX, y);
  doc.text(`Date: ${invoiceDate}`, pageWidth - marginX, y, { align: 'right' });
  y += 16;

  // Divider line
  doc.setFillColor(39, 174, 96);
  doc.rect(marginX, y, contentWidth, 2, 'F');
  y += 28;

  const drawRows = (rows) => {
    for (const [label, value] of rows) {
      doc.setTextColor(44, 62, 80);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text(label, marginX, y);

      doc.setTextColor(16, 24, 40);
      doc.setFont('helvetica', 'normal');
      const wrapped = doc.splitTextToSize(value || '-', contentWidth - 130);
      doc.text(wrapped, marginX + 130, y);
      y += Math.max(20, wrapped.length * 14 + 6);
    }
  };

  // Supplier details
  doc.setTextColor(44, 62, 80);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('SUPPLIER DETAILS', marginX, y);
  y += 20;

  drawRows([
    ['Name:', name || '-'],
    ['Email:', email || '-'],
    ['Address:', address || '-'],
  ]);
  y += 16;

  // Order details
  doc.setTextColor(44, 62, 80);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('ORDER DETAILS', marginX, y);
  y += 20;

  const qtyNum = Number(quantity) || 0;
  const rateNum = Number(rate) || 0;
  const totalNum = Number(total) || qtyNum * rateNum;

  drawRows([
    ['Material Type:', type || '-'],
    ['Material:', material || '-'],
    ['Quantity:', `${qtyNum.toFixed(2)} kg`],
    ['Rate:', `Rs. ${rateNum.toFixed(2)} /kg`],
  ]);
  y += 18;

  // Total box
  const boxWidth = 210;
  const boxX = pageWidth - marginX - boxWidth;
  doc.setFillColor(232, 246, 238);
  doc.setDrawColor(39, 174, 96);
  doc.setLineWidth(1.2);
  doc.rect(boxX, y, boxWidth, 42, 'FD');
  doc.setTextColor(39, 174, 96);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(`TOTAL:  Rs. ${totalNum.toFixed(2)}`, boxX + boxWidth / 2, y + 26, { align: 'center' });
  y += 96;

  // Footer
  doc.setTextColor(128, 128, 128);
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(9.5);
  doc.text('Thank you for choosing Digital Vyapari!', pageWidth / 2, y, { align: 'center' });

  const safeName = String(name || 'Supplier').replace(/[^A-Za-z0-9]+/g, '_');
  const fileName = `Invoice_${safeName}_${localDateStamp()}.pdf`;
  doc.save(fileName);
  return fileName;
}
