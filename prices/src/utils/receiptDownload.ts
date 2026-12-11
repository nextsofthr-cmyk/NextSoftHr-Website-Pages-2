import { CurrencyConfig, SubscriptionInvoice } from '../types';
import { getBillingCycleConfig, getEffectiveMonthlyPrice } from '../data/billingCycles';

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];
  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function buildPdfFromJpeg(
  jpegBytes: Uint8Array,
  imgWidth: number,
  imgHeight: number
): Uint8Array {
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  let currentOffset = 0;

  const pushStr = (s: string) => {
    const bytes = encoder.encode(s);
    chunks.push(bytes);
    currentOffset += bytes.length;
  };

  const pushBytes = (b: Uint8Array) => {
    chunks.push(b);
    currentOffset += b.length;
  };

  // A4 page size in PDF points (72 dpi): 595.28 x 841.89
  const pageW = 595.28;
  const pageH = 841.89;
  const contentStream = `q\n${pageW.toFixed(2)} 0 0 ${pageH.toFixed(2)} 0 0 cm\n/Im1 Do\nQ\n`;

  pushStr('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n');

  const offsets: number[] = [0];

  // Object 1: Catalog
  offsets[1] = currentOffset;
  pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  // Object 2: Pages
  offsets[2] = currentOffset;
  pushStr('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

  // Object 3: Page
  offsets[3] = currentOffset;
  pushStr(
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW.toFixed(2)} ${pageH.toFixed(
      2
    )}] /Resources << /XObject << /Im1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
  );

  // Object 4: JPEG Image XObject
  offsets[4] = currentOffset;
  pushStr(
    `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${imgWidth} /Height ${imgHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
  );
  pushBytes(jpegBytes);
  pushStr('\nendstream\nendobj\n');

  // Object 5: Content Stream
  offsets[5] = currentOffset;
  pushStr(`5 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}\nendstream\nendobj\n`);

  // Cross-reference table
  const xrefOffset = currentOffset;
  pushStr('xref\n0 6\n');
  pushStr('0000000000 65535 f \n');
  for (let i = 1; i <= 5; i++) {
    pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }

  pushStr(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`);

  const totalLength = chunks.reduce((sum, c) => sum + c.length, 0);
  const result = new Uint8Array(totalLength);
  let pos = 0;
  for (const chunk of chunks) {
    result.set(chunk, pos);
    pos += chunk.length;
  }
  return result;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function triggerFileDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  setTimeout(() => {
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, 1500);
}

export function getReceiptFilename(invoice: SubscriptionInvoice, ext: 'pdf' | 'html'): string {
  const docType = invoice.status === 'PAID' ? 'Official-Receipt' : 'ProForma-Invoice';
  const docId = invoice.status === 'PAID' ? invoice.receiptNumber : invoice.invoiceNumber;
  return `NextSofthr-${docType}-${docId}.${ext}`;
}

export function downloadReceiptAsPdf(
  invoice: SubscriptionInvoice,
  currencyConfig: CurrencyConfig
): void {
  const W = 1240;
  const H = 1754;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    downloadReceiptAsHtml(invoice, currencyConfig);
    return;
  }

  const cycleConfig = getBillingCycleConfig(invoice.billingCycle);
  const billingMonths = invoice.billingMonths || cycleConfig.months;
  const billingDiscount = invoice.billingDiscountPercent ?? cycleConfig.discountPercent;
  const isPaid = invoice.status === 'PAID';
  const padX = 72;
  const contentW = W - padX * 2;

  // White paper background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, W, H);

  // Top Dual Brand Accent Bar
  ctx.fillStyle = '#0265DC';
  ctx.fillRect(0, 0, W * 0.72, 14);
  ctx.fillStyle = '#A3E635';
  ctx.fillRect(W * 0.72, 0, W * 0.28, 14);

  let y = 66;

  // Brand Mark
  drawRoundedRect(ctx, padX, y, 58, 58, 14);
  ctx.fillStyle = '#0265DC';
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 34px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('N', padX + 29, y + 30);

  // Brand Title
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = '800 32px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#0B132B';
  ctx.fillText('NextSofthr', padX + 74, y + 28);

  ctx.font = '600 14px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#64748B';
  ctx.fillText('ENTERPRISE CLOUD TECHNOLOGIES LTD', padX + 74, y + 50);

  // Company Metadata (Left)
  ctx.font = '500 15px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#475569';
  ctx.fillText('Tax Identification Number (TIN): 24891048-0001', padX, y + 92);
  ctx.fillText('Pan-African Headquarters • MsmeBooks Tech Center', padX, y + 115);
  ctx.fillText('Hotline: +234 915 848 2622 • billing@nextsofthr.org', padX, y + 138);

  // Right Header: Status Badge & Document Numbers
  const badgeText = isPaid ? '✓ PAID & VERIFIED RECEIPT' : 'PRO-FORMA TAX INVOICE';
  ctx.font = '800 14px system-ui, -apple-system, sans-serif';
  const badgeW = ctx.measureText(badgeText).width + 36;
  drawRoundedRect(ctx, W - padX - badgeW, y, badgeW, 34, 17);
  ctx.fillStyle = isPaid ? '#ECFDF5' : '#FFFBEB';
  ctx.fill();
  ctx.strokeStyle = isPaid ? '#6EE7B7' : '#FCD34D';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = isPaid ? '#047857' : '#B45309';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(badgeText, W - padX - badgeW / 2, y + 18);

  ctx.textAlign = 'right';
  ctx.textBaseline = 'alphabetic';
  ctx.font = '800 28px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#0B132B';
  ctx.fillText(invoice.invoiceNumber, W - padX, y + 72);

  ctx.font = '500 15px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillStyle = '#475569';
  ctx.fillText(`Receipt ID: ${invoice.receiptNumber}`, W - padX, y + 98);
  ctx.fillText(`Issue Date: ${invoice.date}`, W - padX, y + 120);
  if (!isPaid) {
    ctx.fillText(`Due Date: ${invoice.dueDate}`, W - padX, y + 142);
  } else {
    ctx.fillText(`Payment Mode: ${invoice.gatewayName}`, W - padX, y + 142);
  }

  y += 172;
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(padX, y);
  ctx.lineTo(W - padX, y);
  ctx.stroke();

  y += 28;

  // Billed To & Payment Verification Cards
  const cardGap = 24;
  const cardW = (contentW - cardGap) / 2;
  const cardH = 192;

  // Card 1: Billed To
  drawRoundedRect(ctx, padX, y, cardW, cardH, 18);
  ctx.fillStyle = '#F8FAFC';
  ctx.fill();
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.font = '700 13px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#64748B';
  ctx.fillText('BILLED TO (CUSTOMER DETAILS)', padX + 24, y + 32);

  ctx.font = '800 20px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#0F172A';
  ctx.fillText(invoice.customer.fullName, padX + 24, y + 62);

  ctx.font = '600 16px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#334155';
  ctx.fillText(invoice.customer.companyName, padX + 24, y + 86);

  ctx.font = '400 14px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#475569';
  ctx.fillText(invoice.customer.email, padX + 24, y + 114);
  ctx.fillText(`${invoice.customer.phone}  •  ${invoice.customer.country}`, padX + 24, y + 136);
  if (invoice.customer.address) {
    ctx.fillText(invoice.customer.address.slice(0, 56), padX + 24, y + 158);
  }
  if (invoice.customer.taxId) {
    ctx.font = '500 13px ui-monospace, SFMono-Regular, monospace';
    ctx.fillText(`TIN / VAT: ${invoice.customer.taxId}`, padX + 24, y + 178);
  }

  // Card 2: Payment Verification
  const c2x = padX + cardW + cardGap;
  drawRoundedRect(ctx, c2x, y, cardW, cardH, 18);
  ctx.fillStyle = '#F8FAFC';
  ctx.fill();
  ctx.strokeStyle = '#E2E8F0';
  ctx.stroke();

  ctx.font = '700 13px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#64748B';
  ctx.fillText('PAYMENT & SUBSCRIPTION VERIFICATION', c2x + 24, y + 32);

  const metaRows: [string, string, string?][] = [
    ['Gateway Provider:', invoice.gatewayName, '#0F172A'],
    ['Transaction Ref:', invoice.paymentReference, isPaid ? '#059669' : '#B45309'],
    ['Payment Method:', invoice.paymentMethod.slice(0, 34), '#334155'],
    [
      'Billing Term:',
      `${cycleConfig.label} (${billingMonths} mo${billingMonths > 1 ? 's' : ''}${
        billingDiscount > 0 ? ` • -${billingDiscount}%` : ''
      })`,
      '#334155',
    ],
    [
      'Team Headcount:',
      invoice.employeeCount ? `${invoice.employeeCount.toLocaleString()} employees` : 'Standard License',
      '#0265DC',
    ],
  ];

  let my = y + 66;
  for (const [label, val, color] of metaRows) {
    ctx.textAlign = 'left';
    ctx.font = '500 14px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = '#64748B';
    ctx.fillText(label, c2x + 24, my);

    ctx.textAlign = 'right';
    ctx.font = '700 14px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = color || '#0F172A';
    ctx.fillText(val, c2x + cardW - 24, my);
    my += 27;
  }

  y += cardH + 34;

  // Itemized Table Header
  drawRoundedRect(ctx, padX, y, contentW, 48, 12);
  ctx.fillStyle = '#0B132B';
  ctx.fill();

  const colItemX = padX + 22;
  const colCycleX = padX + contentW * 0.61;
  const colUsdX = padX + contentW * 0.78;
  const colAmtX = W - padX - 22;

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 13px system-ui, -apple-system, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText('ITEM & DESCRIPTION', colItemX, y + 25);
  ctx.textAlign = 'center';
  ctx.fillText('CYCLE', colCycleX, y + 25);
  ctx.textAlign = 'right';
  ctx.fillText('PRICE (USD)', colUsdX, y + 25);
  ctx.fillText(`AMOUNT (${invoice.currency})`, colAmtX, y + 25);

  y += 54;
  ctx.textBaseline = 'alphabetic';

  // Main Plan Row
  const planHeadline = `NextSofthr ${invoice.planName} Plan${
    invoice.employeeCount ? ` (${invoice.employeeCount.toLocaleString()} employees)` : ''
  }`;
  const planSub = `${
    invoice.employeeCount && invoice.perEmployeeMonthlyUSD
      ? `${invoice.employeeCount.toLocaleString()} emp × ${currencyConfig.format(
          invoice.perEmployeeMonthlyUSD
        )}/emp/mo • `
      : ''
  }Core HR, Multi-Currency Payroll, Time & Attendance, ESS`;

  ctx.textAlign = 'left';
  ctx.font = '700 17px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#0F172A';
  ctx.fillText(planHeadline, colItemX, y + 28);

  ctx.font = '400 13px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#64748B';
  const subLines = wrapTextLines(ctx, planSub, contentW * 0.49);
  subLines.slice(0, 2).forEach((line, idx) => {
    ctx.fillText(line, colItemX, y + 50 + idx * 18);
  });

  ctx.textAlign = 'center';
  ctx.font = '600 14px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#334155';
  ctx.fillText(`${cycleConfig.label} (${billingMonths}m)`, colCycleX, y + 34);

  ctx.textAlign = 'right';
  ctx.font = '500 14px ui-monospace, SFMono-Regular, monospace';
  ctx.fillStyle = '#334155';
  ctx.fillText(`$${invoice.planPriceUSD.toFixed(2)}`, colUsdX, y + 34);

  ctx.font = '700 16px ui-monospace, SFMono-Regular, monospace';
  ctx.fillStyle = '#0F172A';
  ctx.fillText(currencyConfig.format(invoice.planPriceUSD), colAmtX, y + 34);

  y += subLines.length > 1 ? 84 : 70;
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padX, y);
  ctx.lineTo(W - padX, y);
  ctx.stroke();

  // Add-on Rows (cap display comfortably on 1 A4 page, summarize overflow if > 8 add-ons)
  const maxRows = 7;
  const visibleAddOns = invoice.selectedAddOns.slice(0, maxRows);
  const hiddenCount = invoice.selectedAddOns.length - visibleAddOns.length;

  for (const addon of visibleAddOns) {
    const monthlyUnit = getEffectiveMonthlyPrice(
      addon.monthlyPrice,
      invoice.billingCycle,
      addon.yearlyPrice
    );
    const price = monthlyUnit * billingMonths;

    ctx.textAlign = 'left';
    ctx.font = '600 15px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = '#1E293B';
    ctx.fillText(`${addon.name} (Add-on Extension)`, colItemX, y + 26);

    ctx.font = '400 12px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = '#64748B';
    ctx.fillText(addon.description.slice(0, 74) + (addon.description.length > 74 ? '…' : ''), colItemX, y + 46);

    ctx.textAlign = 'center';
    ctx.font = '500 13px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = '#475569';
    ctx.fillText(`${cycleConfig.label} (${billingMonths}m)`, colCycleX, y + 32);

    ctx.textAlign = 'right';
    ctx.font = '500 14px ui-monospace, SFMono-Regular, monospace';
    ctx.fillText(`$${price.toFixed(2)}`, colUsdX, y + 32);

    ctx.font = '700 15px ui-monospace, SFMono-Regular, monospace';
    ctx.fillStyle = '#0F172A';
    ctx.fillText(currencyConfig.format(price), colAmtX, y + 32);

    y += 62;
    ctx.strokeStyle = '#F1F5F9';
    ctx.beginPath();
    ctx.moveTo(padX, y);
    ctx.lineTo(W - padX, y);
    ctx.stroke();
  }

  if (hiddenCount > 0) {
    const remainingTotal = invoice.selectedAddOns.slice(maxRows).reduce((sum, addon) => {
      const m = getEffectiveMonthlyPrice(addon.monthlyPrice, invoice.billingCycle, addon.yearlyPrice);
      return sum + m * billingMonths;
    }, 0);
    ctx.textAlign = 'left';
    ctx.font = '600 14px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = '#475569';
    ctx.fillText(`+ ${hiddenCount} additional bundled extension module(s)`, colItemX, y + 26);
    ctx.textAlign = 'right';
    ctx.font = '500 14px ui-monospace, SFMono-Regular, monospace';
    ctx.fillText(`$${remainingTotal.toFixed(2)}`, colUsdX, y + 26);
    ctx.font = '700 15px ui-monospace, SFMono-Regular, monospace';
    ctx.fillText(currencyConfig.format(remainingTotal), colAmtX, y + 26);
    y += 46;
  }

  // Position Totals Block cleanly in lower third (minimum y + 34)
  const totalsY = Math.max(y + 34, 1260);

  // Left Compliance Box
  drawRoundedRect(ctx, padX, totalsY, contentW * 0.48, 224, 16);
  ctx.fillStyle = '#F8FAFC';
  ctx.fill();
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.font = '700 15px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#0F172A';
  ctx.fillText('Statutory Compliance Notice', padX + 22, totalsY + 34);

  const complianceParagraph =
    'This document constitutes an official valid tax receipt/invoice under regional Value Added Tax (VAT) regulations. All applicable taxes reflect a statutory 7.5% Exclusive VAT rate.';
  ctx.font = '400 13px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#475569';
  wrapTextLines(ctx, complianceParagraph, contentW * 0.48 - 44).forEach((line, idx) => {
    ctx.fillText(line, padX + 22, totalsY + 62 + idx * 20);
  });

  drawRoundedRect(ctx, padX + 22, totalsY + 136, contentW * 0.48 - 44, 64, 10);
  ctx.fillStyle = '#EFF6FF';
  ctx.fill();
  ctx.font = '600 12px ui-monospace, SFMono-Regular, monospace';
  ctx.fillStyle = '#1E40AF';
  ctx.fillText(
    `Benchmark Rate: 1 USD = ${currencyConfig.symbol}${currencyConfig.exchangeRate.toLocaleString()} ${invoice.currency}`,
    padX + 36,
    totalsY + 162
  );
  ctx.fillText('Zero cross-border foreign transaction surcharges.', padX + 36, totalsY + 184);

  // Right Totals Breakdown
  const sumX = padX + contentW * 0.54;
  const sumW = contentW * 0.46;
  let sy = totalsY + 20;

  const drawTotalLine = (label: string, value: string, color = '#334155', bold = false) => {
    ctx.textAlign = 'left';
    ctx.font = `${bold ? '700' : '500'} 15px system-ui, -apple-system, sans-serif`;
    ctx.fillStyle = color;
    ctx.fillText(label, sumX, sy);
    ctx.textAlign = 'right';
    ctx.font = `700 15px ui-monospace, SFMono-Regular, monospace`;
    ctx.fillText(value, sumX + sumW, sy);
    sy += 34;
  };

  drawTotalLine('Subtotal (Base Plan + Add-ons):', currencyConfig.format(invoice.subtotalUSD));
  if (invoice.discountAmountUSD > 0) {
    drawTotalLine(
      `Promo Discount (${invoice.promoCode || 'PROMO'}):`,
      `-${currencyConfig.format(invoice.discountAmountUSD)}`,
      '#059669',
      true
    );
  }
  drawTotalLine('Net Taxable Amount:', currencyConfig.format(invoice.taxableSubtotalUSD));
  drawTotalLine('Value Added Tax (7.5% VAT):', `+${currencyConfig.format(invoice.vatAmountUSD)}`, '#0F172A', true);

  sy += 6;
  drawRoundedRect(ctx, sumX - 16, sy - 8, sumW + 16, 86, 14);
  ctx.fillStyle = '#0B132B';
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.font = '800 16px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(isPaid ? 'TOTAL AMOUNT PAID' : 'TOTAL AMOUNT DUE', sumX, sy + 28);
  ctx.font = '500 12px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#94A3B8';
  ctx.fillText(`Invoiced in ${invoice.currency} • ${invoice.gatewayName}`, sumX, sy + 52);

  ctx.textAlign = 'right';
  ctx.font = '800 24px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#A3E635';
  ctx.fillText(invoice.totalFormatted, sumX + sumW - 8, sy + 30);
  ctx.font = '500 13px ui-monospace, SFMono-Regular, monospace';
  ctx.fillStyle = '#CBD5E1';
  ctx.fillText(`≈ $${invoice.totalUSD.toFixed(2)} USD`, sumX + sumW - 8, sy + 56);

  // Footer
  const footerY = H - 78;
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(padX, footerY - 22);
  ctx.lineTo(W - padX, footerY - 22);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.font = '700 13px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#059669';
  ctx.fillText('✓ Electronically signed & verified by NextSofthr Cloud Billing Ledger', padX, footerY + 6);

  ctx.textAlign = 'right';
  ctx.font = '500 13px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#64748B';
  ctx.fillText('Support: support@nextsofthr.org  •  https://nextsofthr.org', W - padX, footerY + 6);

  try {
    const dataUrl = canvas.toDataURL('image/jpeg', 0.93);
    const base64 = dataUrl.split(',')[1];
    const binaryStr = atob(base64);
    const jpegBytes = new Uint8Array(binaryStr.length);
    for (let i = 0; i < binaryStr.length; i++) {
      jpegBytes[i] = binaryStr.charCodeAt(i);
    }
    const pdfBytes = buildPdfFromJpeg(jpegBytes, W, H);
    const pdfBuffer = pdfBytes.buffer.slice(
      pdfBytes.byteOffset,
      pdfBytes.byteOffset + pdfBytes.byteLength
    ) as ArrayBuffer;
    const blob = new Blob([pdfBuffer], { type: 'application/pdf' });
    triggerFileDownload(blob, getReceiptFilename(invoice, 'pdf'));
  } catch (err) {
    console.error('PDF generation failed, falling back to HTML receipt download', err);
    downloadReceiptAsHtml(invoice, currencyConfig);
  }
}

export function downloadReceiptAsHtml(
  invoice: SubscriptionInvoice,
  currencyConfig: CurrencyConfig
): void {
  const cycleConfig = getBillingCycleConfig(invoice.billingCycle);
  const billingMonths = invoice.billingMonths || cycleConfig.months;
  const billingDiscount = invoice.billingDiscountPercent ?? cycleConfig.discountPercent;
  const isPaid = invoice.status === 'PAID';

  const addOnRows = invoice.selectedAddOns
    .map((addon) => {
      const monthlyUnit = getEffectiveMonthlyPrice(
        addon.monthlyPrice,
        invoice.billingCycle,
        addon.yearlyPrice
      );
      const price = monthlyUnit * billingMonths;
      return `
        <tr>
          <td>
            <strong>${addon.name} (Add-on Extension)</strong>
            <div class="muted">${addon.description}</div>
          </td>
          <td class="center">${cycleConfig.label} (${billingMonths}m)</td>
          <td class="right mono">$${price.toFixed(2)}</td>
          <td class="right mono"><strong>${currencyConfig.format(price)}</strong></td>
        </tr>
      `;
    })
    .join('');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>NextSofthr ${isPaid ? 'Official Receipt' : 'Pro-Forma Tax Invoice'} - ${invoice.invoiceNumber}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; background: #f8fafc; margin: 0; padding: 32px; }
    .sheet { max-width: 820px; margin: 0 auto; background: #fff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 25px rgba(15,23,42,0.06); }
    .topbar { height: 8px; background: linear-gradient(90deg, #0265DC 70%, #A3E635 70%); }
    .inner { padding: 36px; }
    .header { display: flex; justify-content: space-between; gap: 24px; border-bottom: 1px solid #e2e8f0; padding-bottom: 24px; }
    .badge { display: inline-block; padding: 5px 12px; border-radius: 999px; font-size: 11px; font-weight: 800; letter-spacing: .04em; background: ${isPaid ? '#ecfdf5' : '#fffbeb'}; color: ${isPaid ? '#047857' : '#b45309'}; border: 1px solid ${isPaid ? '#6ee7b7' : '#fcd34d'}; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin: 24px 0; }
    .card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; font-size: 13px; }
    .label { font-size: 11px; font-weight: 700; color: #64748b; text-transform: uppercase; margin-bottom: 8px; }
    table { width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 13px; }
    th { background: #0b132b; color: #fff; text-align: left; padding: 12px; font-size: 11px; text-transform: uppercase; }
    td { padding: 12px; border-bottom: 1px solid #f1f5f9; vertical-align: top; }
    .center { text-align: center; }
    .right { text-align: right; }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
    .muted { color: #64748b; font-size: 12px; margin-top: 3px; }
    .totals { max-width: 340px; margin-left: auto; margin-top: 24px; font-size: 13px; }
    .totals-row { display: flex; justify-content: space-between; padding: 6px 0; }
    .grand-total { background: #0b132b; color: #fff; padding: 14px 16px; border-radius: 10px; margin-top: 10px; display: flex; justify-content: space-between; align-items: center; }
    .grand-total .amount { color: #a3e635; font-size: 20px; font-weight: 800; }
    .footer { margin-top: 28px; padding-top: 16px; border-top: 1px solid #e2e8f0; display: flex; justify-content: space-between; font-size: 12px; color: #64748b; }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="topbar"></div>
    <div class="inner">
      <div class="header">
        <div>
          <h1 style="margin:0;font-size:24px;">Next<span style="color:#0265DC;">Soft</span><span style="color:#65A30D;">hr</span></h1>
          <div class="muted">Enterprise Cloud Technologies Ltd • TIN: 24891048-0001</div>
          <div class="muted">Pan-African Headquarters • billing@nextsofthr.org</div>
        </div>
        <div style="text-align:right;">
          <div class="badge">${isPaid ? '✓ PAID & VERIFIED RECEIPT' : 'PRO-FORMA TAX INVOICE'}</div>
          <div style="font-size:18px;font-weight:800;margin-top:8px;">${invoice.invoiceNumber}</div>
          <div class="muted mono">Receipt: ${invoice.receiptNumber} • ${invoice.date}</div>
        </div>
      </div>

      <div class="grid">
        <div class="card">
          <div class="label">Billed To</div>
          <strong>${escapeHtml(invoice.customer.fullName)}</strong><br />
          ${escapeHtml(invoice.customer.companyName)}<br />
          <span class="muted">${escapeHtml(invoice.customer.email)} • ${escapeHtml(invoice.customer.phone)}<br />${escapeHtml(invoice.customer.country)}</span>
          ${invoice.customer.taxId ? `<div class="muted mono">TIN / VAT: ${escapeHtml(invoice.customer.taxId)}</div>` : ''}
        </div>
        <div class="card">
          <div class="label">Payment Verification</div>
          <div>Gateway: <strong>${escapeHtml(invoice.gatewayName)}</strong></div>
          <div>Reference: <strong class="mono">${escapeHtml(invoice.paymentReference)}</strong></div>
          <div>Method: ${escapeHtml(invoice.paymentMethod)}</div>
          <div>Term: ${escapeHtml(cycleConfig.label)} (${billingMonths}m${billingDiscount > 0 ? ` • -${billingDiscount}%` : ''})</div>
          ${invoice.employeeCount ? `<div>Employees: <strong>${invoice.employeeCount.toLocaleString()}</strong></div>` : ''}
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th>Item &amp; Description</th>
            <th class="center">Cycle</th>
            <th class="right">Price (USD)</th>
            <th class="right">Amount (${escapeHtml(invoice.currency)})</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <strong>NextSofthr ${escapeHtml(invoice.planName)} Plan${invoice.employeeCount ? ` (${invoice.employeeCount.toLocaleString()} employees)` : ''}</strong>
              <div class="muted">${
                invoice.employeeCount && invoice.perEmployeeMonthlyUSD
                  ? `${invoice.employeeCount.toLocaleString()} employees × ${escapeHtml(currencyConfig.format(invoice.perEmployeeMonthlyUSD))}/emp/mo • `
                  : ''
              }Core HR, Multi-Currency Payroll, Time &amp; Attendance, ESS</div>
            </td>
            <td class="center">${escapeHtml(cycleConfig.label)} (${billingMonths}m)</td>
            <td class="right mono">$${invoice.planPriceUSD.toFixed(2)}</td>
            <td class="right mono"><strong>${escapeHtml(currencyConfig.format(invoice.planPriceUSD))}</strong></td>
          </tr>
          ${addOnRows}
        </tbody>
      </table>

      <div class="totals">
        <div class="totals-row"><span>Subtotal:</span><span class="mono">${escapeHtml(currencyConfig.format(invoice.subtotalUSD))}</span></div>
        ${invoice.discountAmountUSD > 0 ? `<div class="totals-row" style="color:#059669;"><span>Promo (${escapeHtml(invoice.promoCode || 'PROMO')}):</span><span class="mono">-${escapeHtml(currencyConfig.format(invoice.discountAmountUSD))}</span></div>` : ''}
        <div class="totals-row"><span>Net Taxable:</span><span class="mono">${escapeHtml(currencyConfig.format(invoice.taxableSubtotalUSD))}</span></div>
        <div class="totals-row"><span>VAT (7.5% Exclusive):</span><span class="mono">+${escapeHtml(currencyConfig.format(invoice.vatAmountUSD))}</span></div>
        <div class="grand-total">
          <div>
            <strong>${isPaid ? 'Total Amount Paid' : 'Total Amount Due'}</strong>
            <div style="font-size:11px;color:#94a3b8;">≈ $${invoice.totalUSD.toFixed(2)} USD</div>
          </div>
          <div class="amount mono">${escapeHtml(invoice.totalFormatted)}</div>
        </div>
      </div>

      <div class="footer">
        <span>✓ Electronically signed &amp; verified by NextSofthr Cloud Billing Ledger</span>
        <span>support@nextsofthr.org</span>
      </div>
    </div>
  </div>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  triggerFileDownload(blob, getReceiptFilename(invoice, 'html'));
}
