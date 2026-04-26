// BillingReportGenerator.ts
// Generates a PDF billing report using jsPDF (client-side, no backend needed)
// Install: npm install jspdf

import jsPDF from 'jspdf';

export interface DailyUsageEntry {
  date: string;        // e.g. "2026-04-01"
  kwh: number;
  cost: number;
}

export interface BillingReportData {
  userName: string;
  billingPeriod: string;        // e.g. "March 2026"
  billingDate: string;          // e.g. "April 1, 2026"
  totalKwh: number;
  finalBill: number;
  budget: number;
  kwhRate: number;
  dailyUsage: DailyUsageEntry[];
}

// ─── Exact Brand Palette ────────────────────────────────────────────────────
const GREEN = [121, 227, 129] as [number, number, number]; // #79e381
const NAVY  = [30, 58, 138]   as [number, number, number]; // #1e3a8a
const DARK  = [33, 37, 41]    as [number, number, number]; // #212529
const SKY   = [48, 190, 225]  as [number, number, number]; // #30bee1
const BLUE  = [0, 156, 209]   as [number, number, number]; // #009CD1

// Utility Colors
const WHITE = [255, 255, 255] as [number, number, number];
const LIGHT = [248, 249, 250] as [number, number, number]; // Very faint gray for bg
const RED   = [231, 76, 60]   as [number, number, number]; // Warning color for over budget

function hexBar(
  doc: jsPDF,
  x: number, y: number,
  w: number, h: number,
  color: [number, number, number]
) {
  doc.setFillColor(...color);
  doc.roundedRect(x, y, w, h, 2, 2, 'F');
}

export function generateBillingReport(data: BillingReportData): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pw = 210; // page width mm
  const ph = 297; // page height mm
  const margin = 16;
  const contentW = pw - margin * 2;

  // ── Background ──────────────────────────────────────────────────────────
  doc.setFillColor(...LIGHT);
  doc.rect(0, 0, pw, ph, 'F');

  // ── Gradient Header Band ────────────────────────────────────────────────
  // jsPDF doesn't natively do CSS gradients well, so we draw it manually
  // Interpolating from BLUE (#009CD1) to GREEN (#79e381)
  const headerHeight = 42;
  const steps = headerHeight * 2; // 0.5mm steps for smooth gradient
  
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const r = Math.round(BLUE[0] + (GREEN[0] - BLUE[0]) * t);
    const g = Math.round(BLUE[1] + (GREEN[1] - BLUE[1]) * t);
    const b = Math.round(BLUE[2] + (GREEN[2] - BLUE[2]) * t);
    doc.setFillColor(r, g, b);
    doc.rect(0, i / 2, pw, 0.6, 'F'); // slightly overlap to prevent white lines
  }

  // Accent stripe at the bottom of the gradient
  doc.setFillColor(...NAVY);
  doc.rect(0, 40, pw, 2, 'F');

  // Title
  doc.setTextColor(...WHITE);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('ELECTRICITY BILLING REPORT', margin, 18);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...WHITE);
  doc.text(`Billing Period: ${data.billingPeriod}`, margin, 27);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generated: ${data.billingDate}`, margin, 33);

  // User name top-right
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...WHITE);
  doc.text(data.userName, pw - margin, 18, { align: 'right' });

  // ── Summary cards row ───────────────────────────────────────────────────
  const cardY = 52;
  const cardH = 28;
  const cardW = (contentW - 8) / 3;

  const isOver = data.finalBill > data.budget;

  const cards = [
    { label: 'TOTAL CONSUMED', value: `${data.totalKwh.toFixed(2)} kWh`, color: BLUE },
    { label: 'FINAL BILL',     value: `P${data.finalBill.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, color: isOver ? RED : NAVY },
    { label: 'MONTHLY BUDGET', value: `P${data.budget.toLocaleString()}`, color: DARK },
  ];

  cards.forEach((card, i) => {
    const cx = margin + i * (cardW + 4);
    hexBar(doc, cx, cardY, cardW, cardH, card.color);
    doc.setTextColor(...WHITE);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.text(card.label, cx + 6, cardY + 8);
    doc.setFontSize(14);
    doc.text(card.value, cx + 6, cardY + 20);
  });

  // ── Budget vs Actual bar ─────────────────────────────────────────────────
  let y = cardY + cardH + 12;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...DARK);
  doc.text('BUDGET UTILIZATION', margin, y);

  const pct = Math.min((data.finalBill / data.budget) * 100, 100);
  const barY = y + 3;
  const barH = 7;
  const barW = contentW;

  // track (Light Gray)
  doc.setFillColor(225, 230, 235);
  doc.roundedRect(margin, barY, barW, barH, 3, 3, 'F');

  // fill (GREEN if under, RED if over)
  const fillColor = pct >= 100 ? RED : GREEN;
  doc.setFillColor(...fillColor);
  doc.roundedRect(margin, barY, (barW * pct) / 100, barH, 3, 3, 'F');

  // label
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...DARK);
  doc.text(`${pct.toFixed(1)}% of budget used`, margin + barW, barY + 5.5, { align: 'right' });

  y += barH + 14;

  // ── Rate info row ────────────────────────────────────────────────────────
  doc.setFillColor(...WHITE);
  doc.roundedRect(margin, y, contentW, 14, 3, 3, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...DARK);
  doc.text('RATE / kWh', margin + 6, y + 6);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...BLUE);
  doc.text(`P${data.kwhRate.toFixed(4)}`, margin + 6, y + 12);

  const savings = data.budget - data.finalBill;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...(savings >= 0 ? GREEN : RED));
  const savingsLabel = savings >= 0 ? 'UNDER BUDGET BY' : 'OVER BUDGET BY';
  doc.text(savingsLabel, margin + contentW / 2, y + 6);
  doc.setFontSize(11);
  doc.text(`P${Math.abs(savings).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, margin + contentW / 2, y + 12);

  y += 22;

  // ── Daily Usage Chart ────────────────────────────────────────────────────
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...DARK);
  doc.text('DAILY USAGE TREND (kWh)', margin, y);
  y += 4;

  const chartH = 52;
  const chartW = contentW;
  const chartX = margin;
  const chartY = y;

  // Chart background
  doc.setFillColor(...WHITE);
  doc.roundedRect(chartX, chartY, chartW, chartH, 3, 3, 'F');

  if (data.dailyUsage.length > 0) {
    const maxKwh = Math.max(...data.dailyUsage.map(d => d.kwh), 0.01);
    const barCount = data.dailyUsage.length;
    const innerPad = 6;
    const innerW = chartW - innerPad * 2;
    const innerH = chartH - 14;
    const bw = Math.min(innerW / barCount - 1.5, 8);

    // Gridlines
    doc.setDrawColor(240, 240, 240);
    doc.setLineWidth(0.3);
    for (let g = 0; g <= 4; g++) {
      const gy = chartY + innerPad + (innerH / 4) * g;
      doc.line(chartX + innerPad, gy, chartX + chartW - innerPad, gy);
    }

    data.dailyUsage.forEach((entry, i) => {
      const bh = Math.max((entry.kwh / maxKwh) * innerH, 1);
      const bx = chartX + innerPad + i * (innerW / barCount) + (innerW / barCount - bw) / 2;
      const by = chartY + innerPad + innerH - bh;

      doc.setFillColor(...SKY);
      doc.roundedRect(bx, by, bw, bh, 1, 1, 'F');

      // x-axis label: show every ~5 days
      if (i % 5 === 0 || i === barCount - 1) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(5.5);
        doc.setTextColor(...DARK);
        const dayNum = entry.date.split('-')[2];
        doc.text(dayNum, bx + bw / 2, chartY + innerPad + innerH + 5, { align: 'center' });
      }
    });

    // Y-axis max label
    doc.setFontSize(6);
    doc.setTextColor(...DARK);
    doc.text(`${maxKwh.toFixed(1)} kWh`, chartX + innerPad, chartY + innerPad - 1);
  } else {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...DARK);
    doc.text('No daily usage data available.', chartX + chartW / 2, chartY + chartH / 2, { align: 'center' });
  }

  y += chartH + 14;

  // ── Daily Table (top 10 highest usage days) ──────────────────────────────
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...DARK);
  doc.text('TOP CONSUMPTION DAYS', margin, y);
  y += 4;

  const tableHeaders = ['DATE', 'kWh', 'COST (P)'];
  const colWidths = [50, 40, 50];
  const rowH = 8;

  // Header row
  hexBar(doc, margin, y, contentW, rowH, NAVY);
  doc.setTextColor(...WHITE);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  let cx = margin + 4;
  tableHeaders.forEach((h, i) => {
    doc.text(h, cx, y + 5.5);
    cx += colWidths[i];
  });
  y += rowH;

  // Sort descending by kWh, take top 10
  const topDays = [...data.dailyUsage]
    .sort((a, b) => b.kwh - a.kwh)
    .slice(0, 10);

  topDays.forEach((row, idx) => {
    // Alternating row colors (White and very faint SKY blue)
    const rowBg: [number, number, number] = idx % 2 === 0 ? WHITE : [240, 250, 255];
    doc.setFillColor(...rowBg);
    doc.rect(margin, y, contentW, rowH, 'F');

    doc.setTextColor(...DARK);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    let rx = margin + 4;
    const cells = [
      row.date,
      row.kwh.toFixed(3),
      `P${row.cost.toFixed(2)}`,
    ];
    cells.forEach((cell, i) => {
      doc.text(cell, rx, y + 5.5);
      rx += colWidths[i];
    });
    y += rowH;
  });

  // ── Footer ───────────────────────────────────────────────────────────────
  doc.setFillColor(...DARK);
  doc.rect(0, ph - 14, pw, 14, 'F');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(...SKY);
  doc.text('Generated by SmartWatts', margin, ph - 6);
  doc.setTextColor(...WHITE);
  doc.text(`${data.billingPeriod} Billing Report`, pw - margin, ph - 6, { align: 'right' });

  // ── Save ─────────────────────────────────────────────────────────────────
  const filename = `SmartWatts_${data.billingPeriod.replace(' ', '_')}_Report.pdf`;
  doc.save(filename);
}