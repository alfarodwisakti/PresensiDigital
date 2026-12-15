import { saveBase64FileNatively } from './nativeBridge';
import { jsPDF } from 'jspdf';
import type { SiswaRekapStat } from '../types';

type ReportStatus = 'Hadir' | 'Izin' | 'Sakit' | 'Alpa';
type RgbColor = [number, number, number];

const REPORT_STATUSES: ReportStatus[] = ['Hadir', 'Izin', 'Sakit', 'Alpa'];

// Ukuran kertas A4 Portrait (mm)
const PAGE_WIDTH = 210;
const PAGE_HEIGHT = 297;
const MARGIN_X = 12;
const MARGIN_TOP = 10;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2; // 186 mm
const FOOTER_Y = PAGE_HEIGHT - 7; // 290 mm
const MAX_CONTENT_Y = PAGE_HEIGHT - 14; // 283 mm

// Lebar kolom tabel (total = 186 mm)
const COL_WIDTHS = [9, 65, 13, 14, 14, 14, 14, 16, 27] as const;

// Palet standar institusi SMP Negeri 18 Padang (selaras dengan Template Rekap Standar)
const PALETTE = {
  navyPrimary: [27, 58, 92] as RgbColor,
  navySecondary: [43, 84, 126] as RgbColor,
  skyAccent: [147, 197, 253] as RgbColor,
  skySoft: [234, 242, 250] as RgbColor,
  zebraRow: [248, 250, 252] as RgbColor,
  totalRow: [226, 232, 240] as RgbColor,
  border: [203, 213, 225] as RgbColor,
  borderDark: [148, 163, 184] as RgbColor,
  textPrimary: [15, 23, 42] as RgbColor,
  textMuted: [100, 116, 139] as RgbColor,
  white: [255, 255, 255] as RgbColor,
  greenBg: [220, 252, 231] as RgbColor,
  greenText: [22, 101, 52] as RgbColor,
  blueBg: [219, 234, 254] as RgbColor,
  blueText: [30, 64, 175] as RgbColor,
  amberBg: [254, 243, 199] as RgbColor,
  amberText: [146, 64, 14] as RgbColor,
  redBg: [254, 226, 226] as RgbColor,
  redText: [153, 27, 27] as RgbColor,
  neutralBg: [241, 245, 249] as RgbColor,
  neutralText: [71, 85, 105] as RgbColor
};

const STATUS_STYLE: Record<ReportStatus, { bg: RgbColor; text: RgbColor }> = {
  Hadir: { bg: PALETTE.greenBg, text: PALETTE.greenText },
  Izin: { bg: PALETTE.amberBg, text: PALETTE.amberText },
  Sakit: { bg: PALETTE.blueBg, text: PALETTE.blueText },
  Alpa: { bg: PALETTE.redBg, text: PALETTE.redText }
};

interface EvaluationBadge {
  label: string;
  bg: RgbColor;
  text: RgbColor;
}

interface DailyPdfOptions {
  date: Date;
  className: string;
  academicYear: string;
  students: SiswaRekapStat[];
}

export interface WeeklyPdfPage {
  dates: Date[];
  weekNumber: number;
  monthName: string;
  year: number;
  students: SiswaRekapStat[];
}

interface WeeklyPdfOptions {
  startDate: string;
  endDate: string;
  className: string;
  academicYear: string;
  weeks: WeeklyPdfPage[];
}

export interface SubjectPdfOptions {
  startDate: string;
  endDate: string;
  className: string;
  academicYear: string;
  subjectName: string;
  teacherName: string;
  totalMeetings: number;
  students: SiswaRekapStat[];
}

interface MetadataRow {
  leftLabel: string;
  leftValue: string;
  rightLabel: string;
  rightValue: string;
}

interface AggregateStats {
  totalStudents: number;
  totalHadir: number;
  totalIzin: number;
  totalSakit: number;
  totalAlpa: number;
  avgPersen: number;
  perluPembinaanCount: number;
}

function createPdf(): jsPDF {
  return new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true
  });
}

function formatLongDate(date: Date): string {
  return date.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });
}

function formatSignatureDate(date: Date): string {
  return date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });
}

function formatShortDate(date: Date): string {
  return date.toLocaleDateString('id-ID', {
    weekday: 'short',
    day: '2-digit',
    month: 'short'
  });
}

function formatPrintTimestamp(date: Date): string {
  const tanggal = date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
  const waktu = date.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit'
  });
  return `${tanggal}, ${waktu} WIB`;
}

function formatPercent(value: number): string {
  return Number.isInteger(value) ? `${value}%` : `${value.toFixed(1)}%`;
}

function getEvaluationBadge(
  student: SiswaRekapStat,
  mode: 'daily' | 'numeric'
): EvaluationBadge {
  const totalRecords = student.hadir + student.izin + student.sakit + student.alpa;
  if (totalRecords === 0) {
    return {
      label: 'Belum Tercatat',
      bg: PALETTE.neutralBg,
      text: PALETTE.neutralText
    };
  }
  if (mode === 'daily') {
    if (student.alpa > 0) {
      return { label: 'Alpa (Perhatian)', bg: PALETTE.redBg, text: PALETTE.redText };
    }
    if (student.sakit > 0) {
      return { label: 'Sakit', bg: PALETTE.blueBg, text: PALETTE.blueText };
    }
    if (student.izin > 0) {
      return { label: 'Izin', bg: PALETTE.amberBg, text: PALETTE.amberText };
    }
    return { label: 'Hadir', bg: PALETTE.greenBg, text: PALETTE.greenText };
  }
  if (student.alpa >= 3 || student.persenHadir < 75) {
    return {
      label: 'Perlu Pembinaan',
      bg: PALETTE.redBg,
      text: PALETTE.redText
    };
  }
  if (student.persenHadir >= 95) {
    return {
      label: 'Sangat Baik',
      bg: PALETTE.greenBg,
      text: PALETTE.greenText
    };
  }
  if (student.persenHadir >= 85) {
    return {
      label: 'Baik',
      bg: PALETTE.blueBg,
      text: PALETTE.blueText
    };
  }
  return {
    label: 'Cukup',
    bg: PALETTE.amberBg,
    text: PALETTE.amberText
  };
}

function computeAggregateStats(students: SiswaRekapStat[]): AggregateStats {
  const totalStudents = students.length;
  let totalHadir = 0;
  let totalIzin = 0;
  let totalSakit = 0;
  let totalAlpa = 0;
  let sumPersen = 0;
  let recordedCount = 0;
  let perluPembinaanCount = 0;

  for (const student of students) {
    totalHadir += student.hadir;
    totalIzin += student.izin;
    totalSakit += student.sakit;
    totalAlpa += student.alpa;
    const total = student.hadir + student.izin + student.sakit + student.alpa;
    if (total > 0) {
      sumPersen += student.persenHadir;
      recordedCount += 1;
      if (student.alpa >= 3 || student.persenHadir < 75) {
        perluPembinaanCount += 1;
      }
    }
  }

  const avgPersen = recordedCount > 0 ? sumPersen / recordedCount : 0;
  return {
    totalStudents,
    totalHadir,
    totalIzin,
    totalSakit,
    totalAlpa,
    avgPersen,
    perluPembinaanCount
  };
}

function setFontStyle(
  doc: jsPDF,
  fontSize: number,
  bold: boolean,
  color: RgbColor = PALETTE.textPrimary
): void {
  doc.setFont('helvetica', bold ? 'bold' : 'normal');
  doc.setFontSize(fontSize);
  doc.setTextColor(...color);
}

function drawCell(
  doc: jsPDF,
  x: number,
  y: number,
  width: number,
  height: number,
  value: string,
  options: {
    fill?: RgbColor;
    borderColor?: RgbColor;
    textColor?: RgbColor;
    fontSize?: number;
    bold?: boolean;
    align?: 'left' | 'center' | 'right';
    paddingX?: number;
  } = {}
): void {
  const {
    fill = PALETTE.white,
    borderColor = PALETTE.border,
    textColor = PALETTE.textPrimary,
    fontSize = 7.2,
    bold = false,
    align = 'center',
    paddingX = 1.6
  } = options;

  doc.setDrawColor(...borderColor);
  doc.setLineWidth(0.18);
  doc.setFillColor(...fill);
  doc.rect(x, y, width, height, 'FD');

  if (!value) return;

  setFontStyle(doc, fontSize, bold, textColor);
  const maxWidth = Math.max(width - paddingX * 2, 1);
  const rawLines = doc.splitTextToSize(value, maxWidth) as string[];
  const lines = rawLines.slice(0, 2);
  const lineHeight = fontSize * 0.3528 * 1.15;
  const textHeight = lines.length * lineHeight;
  const textX =
    align === 'left'
      ? x + paddingX
      : align === 'right'
        ? x + width - paddingX
        : x + width / 2;
  const baseline = y + (height - textHeight) / 2 + lineHeight * 0.78;
  doc.text(lines, textX, baseline, { align, maxWidth });
}

function drawCheckmark(
  doc: jsPDF,
  x: number,
  y: number,
  width: number,
  height: number,
  color: RgbColor
): void {
  doc.setDrawColor(...color);
  doc.setLineWidth(0.55);
  doc.line(x + width * 0.36, y + height * 0.54, x + width * 0.46, y + height * 0.68);
  doc.line(x + width * 0.46, y + height * 0.68, x + width * 0.66, y + height * 0.34);
}

function drawHeaderBanner(
  doc: jsPDF,
  title: string,
  className: string,
  academicYear: string
): number {
  const bannerHeight = 18;
  const y = MARGIN_TOP;

  // Background Navy Utama
  doc.setFillColor(...PALETTE.navyPrimary);
  doc.rect(MARGIN_X, y, CONTENT_WIDTH, bannerHeight, 'F');

  // Garis aksen bawah banner
  doc.setFillColor(...PALETTE.skyAccent);
  doc.rect(MARGIN_X, y + bannerHeight, CONTENT_WIDTH, 1.1, 'F');

  setFontStyle(doc, 7.5, true, PALETTE.skyAccent);
  doc.text('SMP NEGERI 18 PADANG  ·  SISTEM PRESENSI DIGITAL', PAGE_WIDTH / 2, y + 5, {
    align: 'center'
  });

  setFontStyle(doc, 12.5, true, PALETTE.white);
  doc.text(title, PAGE_WIDTH / 2, y + 11.2, { align: 'center' });

  setFontStyle(doc, 8, false, [226, 232, 240]);
  doc.text(
    `KELAS ${className}  ·  TAHUN AJARAN ${academicYear}`,
    PAGE_WIDTH / 2,
    y + 15.8,
    { align: 'center' }
  );

  return y + bannerHeight + 3.1;
}

function drawMetadataStrip(doc: jsPDF, y: number, rows: MetadataRow[]): number {
  const rowHeight = 5.4;
  const totalHeight = rows.length * rowHeight + 2;

  doc.setFillColor(...PALETTE.skySoft);
  doc.setDrawColor(...PALETTE.border);
  doc.setLineWidth(0.2);
  doc.rect(MARGIN_X, y, CONTENT_WIDTH, totalHeight, 'FD');

  const midX = MARGIN_X + CONTENT_WIDTH * 0.54;

  rows.forEach((row, index) => {
    const lineY = y + 4.4 + index * rowHeight;

    setFontStyle(doc, 7.2, true, PALETTE.navyPrimary);
    doc.text(`${row.leftLabel}:`, MARGIN_X + 3, lineY);
    const leftLabelWidth = doc.getTextWidth(`${row.leftLabel}: `);
    setFontStyle(doc, 7.2, false, PALETTE.textPrimary);
    doc.text(row.leftValue, MARGIN_X + 3 + leftLabelWidth, lineY, {
      maxWidth: midX - MARGIN_X - leftLabelWidth - 5
    });

    setFontStyle(doc, 7.2, true, PALETTE.navyPrimary);
    doc.text(`${row.rightLabel}:`, midX, lineY);
    const rightLabelWidth = doc.getTextWidth(`${row.rightLabel}: `);
    setFontStyle(doc, 7.2, false, PALETTE.textPrimary);
    doc.text(row.rightValue, midX + rightLabelWidth, lineY, {
      maxWidth: MARGIN_X + CONTENT_WIDTH - midX - rightLabelWidth - 3
    });
  });

  return y + totalHeight + 2.5;
}

function drawKpiSummaryRow(doc: jsPDF, y: number, stats: AggregateStats): number {
  const cardHeight = 11.5;
  const gap = 2.8;
  const cardWidth = (CONTENT_WIDTH - gap * 3) / 4;

  const cards: Array<{
    label: string;
    value: string;
    accent: RgbColor;
    bg: RgbColor;
    valueColor: RgbColor;
  }> = [
    {
      label: 'TOTAL SISWA',
      value: `${stats.totalStudents} Siswa`,
      accent: PALETTE.navyPrimary,
      bg: PALETTE.white,
      valueColor: PALETTE.navyPrimary
    },
    {
      label: 'TOTAL HADIR',
      value: String(stats.totalHadir),
      accent: PALETTE.greenText,
      bg: PALETTE.greenBg,
      valueColor: PALETTE.greenText
    },
    {
      label: 'IZIN / SAKIT / ALPA',
      value: `I: ${stats.totalIzin}  ·  S: ${stats.totalSakit}  ·  A: ${stats.totalAlpa}`,
      accent: PALETTE.amberText,
      bg: PALETTE.amberBg,
      valueColor: PALETTE.amberText
    },
    {
      label: 'RATA-RATA KEHADIRAN',
      value: formatPercent(stats.avgPersen),
      accent: stats.avgPersen < 75 ? PALETTE.redText : PALETTE.blueText,
      bg: stats.avgPersen < 75 ? PALETTE.redBg : PALETTE.blueBg,
      valueColor: stats.avgPersen < 75 ? PALETTE.redText : PALETTE.blueText
    }
  ];

  cards.forEach((card, index) => {
    const cardX = MARGIN_X + index * (cardWidth + gap);
    doc.setFillColor(...card.bg);
    doc.setDrawColor(...PALETTE.border);
    doc.setLineWidth(0.2);
    doc.rect(cardX, y, cardWidth, cardHeight, 'FD');

    // Aksen garis atas kartu
    doc.setFillColor(...card.accent);
    doc.rect(cardX, y, cardWidth, 1.1, 'F');

    setFontStyle(doc, 6.2, true, PALETTE.textMuted);
    doc.text(card.label, cardX + cardWidth / 2, y + 4.6, { align: 'center' });

    setFontStyle(doc, index === 2 ? 7.8 : 9.5, true, card.valueColor);
    doc.text(card.value, cardX + cardWidth / 2, y + 9.4, { align: 'center' });
  });

  return y + cardHeight + 2.8;
}

function drawTableHeader(doc: jsPDF, y: number, groupTitle: string): number {
  const topHeight = 5.4;
  const bottomHeight = 5.2;
  const fullHeight = topHeight + bottomHeight;
  let colX = MARGIN_X;

  const leftHeaders = ['No.', 'Nama Siswa', 'Kelas'];
  leftHeaders.forEach((label, idx) => {
    drawCell(doc, colX, y, COL_WIDTHS[idx], fullHeight, label, {
      fill: PALETTE.navyPrimary,
      borderColor: PALETTE.navySecondary,
      textColor: PALETTE.white,
      fontSize: 7.4,
      bold: true
    });
    colX += COL_WIDTHS[idx];
  });

  const statusGroupWidth = COL_WIDTHS[3] + COL_WIDTHS[4] + COL_WIDTHS[5] + COL_WIDTHS[6];
  drawCell(doc, colX, y, statusGroupWidth, topHeight, groupTitle, {
    fill: PALETTE.navyPrimary,
    borderColor: PALETTE.navySecondary,
    textColor: PALETTE.white,
    fontSize: 7.2,
    bold: true
  });

  REPORT_STATUSES.forEach((status, idx) => {
    const width = COL_WIDTHS[idx + 3];
    drawCell(doc, colX + idx * width, y + topHeight, width, bottomHeight, status, {
      fill: STATUS_STYLE[status].bg,
      borderColor: PALETTE.borderDark,
      textColor: STATUS_STYLE[status].text,
      fontSize: 7,
      bold: true
    });
  });
  colX += statusGroupWidth;

  drawCell(doc, colX, y, COL_WIDTHS[7], fullHeight, '% Hadir', {
    fill: PALETTE.navyPrimary,
    borderColor: PALETTE.navySecondary,
    textColor: PALETTE.white,
    fontSize: 7.2,
    bold: true
  });
  colX += COL_WIDTHS[7];

  drawCell(doc, colX, y, COL_WIDTHS[8], fullHeight, 'Status Evaluasi', {
    fill: PALETTE.navyPrimary,
    borderColor: PALETTE.navySecondary,
    textColor: PALETTE.white,
    fontSize: 7.2,
    bold: true
  });

  return y + fullHeight;
}

function drawStudentRow(
  doc: jsPDF,
  y: number,
  student: SiswaRekapStat,
  rowNumber: number,
  className: string,
  mode: 'daily' | 'numeric'
): number {
  const rowHeight = 5.1;
  const rowFill = rowNumber % 2 === 0 ? PALETTE.zebraRow : PALETTE.white;
  let colX = MARGIN_X;

  drawCell(doc, colX, y, COL_WIDTHS[0], rowHeight, String(rowNumber), {
    fill: rowFill,
    fontSize: 7,
    textColor: PALETTE.textMuted
  });
  colX += COL_WIDTHS[0];

  drawCell(doc, colX, y, COL_WIDTHS[1], rowHeight, student.nama, {
    fill: rowFill,
    fontSize: 7.1,
    align: 'left',
    textColor: PALETTE.textPrimary,
    paddingX: 2
  });
  colX += COL_WIDTHS[1];

  drawCell(doc, colX, y, COL_WIDTHS[2], rowHeight, className, {
    fill: rowFill,
    fontSize: 7,
    textColor: PALETTE.textPrimary
  });
  colX += COL_WIDTHS[2];

  const counts: Record<ReportStatus, number> = {
    Hadir: student.hadir,
    Izin: student.izin,
    Sakit: student.sakit,
    Alpa: student.alpa
  };

  REPORT_STATUSES.forEach((status, idx) => {
    const width = COL_WIDTHS[idx + 3];
    const count = counts[status];
    if (mode === 'daily') {
      const cellFill = count > 0 ? STATUS_STYLE[status].bg : rowFill;
      drawCell(doc, colX, y, width, rowHeight, '', { fill: cellFill });
      if (count > 0) {
        drawCheckmark(doc, colX, y, width, rowHeight, STATUS_STYLE[status].text);
      }
    } else {
      const isHighlight = count > 0;
      drawCell(doc, colX, y, width, rowHeight, String(count), {
        fill: isHighlight && status === 'Alpa' ? PALETTE.redBg : rowFill,
        fontSize: 7.1,
        bold: isHighlight,
        textColor: isHighlight ? STATUS_STYLE[status].text : PALETTE.textMuted
      });
    }
    colX += width;
  });

  const badge = getEvaluationBadge(student, mode);
  const totalRecords = student.hadir + student.izin + student.sakit + student.alpa;
  drawCell(
    doc,
    colX,
    y,
    COL_WIDTHS[7],
    rowHeight,
    totalRecords === 0 ? '-' : formatPercent(student.persenHadir),
    {
      fill: rowFill,
      fontSize: 7.1,
      bold: true,
      textColor: badge.text
    }
  );
  colX += COL_WIDTHS[7];

  drawCell(doc, colX, y, COL_WIDTHS[8], rowHeight, badge.label, {
    fill: badge.bg,
    fontSize: 6.7,
    bold: true,
    textColor: badge.text
  });

  return rowHeight;
}

function drawTotalRow(doc: jsPDF, y: number, stats: AggregateStats, mode: 'daily' | 'numeric'): number {
  const rowHeight = 6;
  let colX = MARGIN_X;
  const labelWidth = COL_WIDTHS[0] + COL_WIDTHS[1] + COL_WIDTHS[2];

  drawCell(doc, colX, y, labelWidth, rowHeight, 'JUMLAH / RATA-RATA KELAS', {
    fill: PALETTE.totalRow,
    borderColor: PALETTE.borderDark,
    textColor: PALETTE.navyPrimary,
    fontSize: 7.3,
    bold: true,
    align: 'right',
    paddingX: 2.5
  });
  colX += labelWidth;

  const totals = [stats.totalHadir, stats.totalIzin, stats.totalSakit, stats.totalAlpa];
  REPORT_STATUSES.forEach((status, idx) => {
    drawCell(doc, colX, y, COL_WIDTHS[idx + 3], rowHeight, String(totals[idx]), {
      fill: PALETTE.totalRow,
      borderColor: PALETTE.borderDark,
      textColor: totals[idx] > 0 ? STATUS_STYLE[status].text : PALETTE.textPrimary,
      fontSize: 7.4,
      bold: true
    });
    colX += COL_WIDTHS[idx + 3];
  });

  drawCell(doc, colX, y, COL_WIDTHS[7], rowHeight, formatPercent(stats.avgPersen), {
    fill: PALETTE.totalRow,
    borderColor: PALETTE.borderDark,
    textColor: PALETTE.navyPrimary,
    fontSize: 7.4,
    bold: true
  });
  colX += COL_WIDTHS[7];

  const alertCount = mode === 'daily' ? stats.totalAlpa : stats.perluPembinaanCount;
  const summaryLabel =
    mode === 'daily'
      ? alertCount > 0
        ? `${alertCount} Siswa Alpa`
        : 'Nihil Alpa'
      : alertCount > 0
        ? `${alertCount} Perlu Pembinaan`
        : 'Semua Terkendali';
  drawCell(doc, colX, y, COL_WIDTHS[8], rowHeight, summaryLabel, {
    fill: alertCount > 0 ? PALETTE.redBg : PALETTE.greenBg,
    borderColor: PALETTE.borderDark,
    textColor: alertCount > 0 ? PALETTE.redText : PALETTE.greenText,
    fontSize: 6.6,
    bold: true
  });

  return y + rowHeight;
}

function drawLegendAndSignatures(
  doc: jsPDF,
  currentY: number,
  options: {
    rightRoleTitle: string;
    rightSignerName?: string;
    printDate: Date;
  }
): void {
  const neededHeight = 35;
  let y = currentY + 2;

  if (y + neededHeight > MAX_CONTENT_Y) {
    doc.addPage();
    y = MARGIN_TOP + 6;
  }

  // Strip kriteria evaluasi standar
  setFontStyle(doc, 6.5, false, PALETTE.textMuted);
  doc.text(
    'Kriteria Evaluasi:  Sangat Baik (>=95%)  ·  Baik (85–94,9%)  ·  Cukup (75–84,9%)  ·  Perlu Pembinaan (<75% atau Alpa >=3)',
    MARGIN_X,
    y + 2.6
  );

  // Blok tanda tangan resmi (kiri: Kepala Sekolah, kanan: Wali Kelas / Guru Mapel)
  const sigY = y + 7.5;
  const leftCenterX = MARGIN_X + 38;
  const rightCenterX = PAGE_WIDTH - MARGIN_X - 38;

  setFontStyle(doc, 7.6, false, PALETTE.textPrimary);
  doc.text('Mengetahui,', leftCenterX, sigY, { align: 'center' });
  doc.text(`Padang, ${formatSignatureDate(options.printDate)}`, rightCenterX, sigY, {
    align: 'center'
  });

  setFontStyle(doc, 7.6, true, PALETTE.textPrimary);
  doc.text('Kepala SMP Negeri 18 Padang', leftCenterX, sigY + 4.2, { align: 'center' });
  doc.text(options.rightRoleTitle, rightCenterX, sigY + 4.2, { align: 'center' });

  const lineY = sigY + 19.5;
  doc.setDrawColor(...PALETTE.textPrimary);
  doc.setLineWidth(0.25);
  doc.line(leftCenterX - 27, lineY, leftCenterX + 27, lineY);
  doc.line(rightCenterX - 27, lineY, rightCenterX + 27, lineY);

  if (options.rightSignerName) {
    setFontStyle(doc, 7.5, true, PALETTE.textPrimary);
    doc.text(options.rightSignerName, rightCenterX, lineY - 1.4, { align: 'center' });
  }

  setFontStyle(doc, 7, false, PALETTE.textMuted);
  doc.text('NIP. ..................................................', leftCenterX, lineY + 4, {
    align: 'center'
  });
  doc.text('NIP. ..................................................', rightCenterX, lineY + 4, {
    align: 'center'
  });
}

function applyPageFooters(doc: jsPDF, printDate: Date): void {
  const totalPages = doc.getNumberOfPages();
  const printedLabel = `Presensi Digital SMP Negeri 18 Padang  ·  Dicetak: ${formatPrintTimestamp(printDate)}`;

  for (let page = 1; page <= totalPages; page += 1) {
    doc.setPage(page);
    doc.setDrawColor(...PALETTE.border);
    doc.setLineWidth(0.2);
    doc.line(MARGIN_X, FOOTER_Y - 3.2, PAGE_WIDTH - MARGIN_X, FOOTER_Y - 3.2);

    setFontStyle(doc, 6.6, false, PALETTE.textMuted);
    doc.text(printedLabel, MARGIN_X, FOOTER_Y);
    doc.text(`Halaman ${page} dari ${totalPages}`, PAGE_WIDTH - MARGIN_X, FOOTER_Y, {
      align: 'right'
    });
  }
}

function renderReportSection(
  doc: jsPDF,
  config: {
    title: string;
    className: string;
    academicYear: string;
    metadataRows: MetadataRow[];
    groupTitle: string;
    students: SiswaRekapStat[];
    mode: 'daily' | 'numeric';
    rightRoleTitle: string;
    rightSignerName?: string;
    printDate: Date;
  }
): void {
  const stats = computeAggregateStats(config.students);

  const drawPageTop = (includeKpi: boolean): number => {
    let y = drawHeaderBanner(doc, config.title, config.className, config.academicYear);
    y = drawMetadataStrip(doc, y, config.metadataRows);
    if (includeKpi) {
      y = drawKpiSummaryRow(doc, y, stats);
    }
    return drawTableHeader(doc, y, config.groupTitle);
  };

  let y = drawPageTop(true);
  const rowHeight = 5.1;

  config.students.forEach((student, index) => {
    if (y + rowHeight > MAX_CONTENT_Y) {
      doc.addPage();
      y = drawPageTop(false);
    }
    y += drawStudentRow(doc, y, student, index + 1, config.className, config.mode);
  });

  if (y + 6 > MAX_CONTENT_Y) {
    doc.addPage();
    y = drawPageTop(false);
  }
  y = drawTotalRow(doc, y, stats, config.mode);

  drawLegendAndSignatures(doc, y, {
    rightRoleTitle: config.rightRoleTitle,
    rightSignerName: config.rightSignerName,
    printDate: config.printDate
  });
}


function savePdfDocument(doc: jsPDF, filename: string): void {
  void saveBase64FileNatively(filename, doc.output('datauristring'), filename, 'application/pdf')
    .then((handled) => {
      if (!handled) {
        doc.save(filename);
      }
    })
    .catch(() => {
      doc.save(filename);
    });
}

export function downloadDailyAttendancePdf(options: DailyPdfOptions): void {
  const doc = createPdf();
  const printDate = new Date();

  renderReportSection(doc, {
    title: 'REKAPITULASI PRESENSI HARIAN',
    className: options.className,
    academicYear: options.academicYear,
    metadataRows: [
      {
        leftLabel: 'Hari / Tanggal',
        leftValue: formatLongDate(options.date),
        rightLabel: 'Format Laporan',
        rightValue: 'Rekap Harian (A4 Standar)'
      }
    ],
    groupTitle: 'Status Presensi Harian',
    students: options.students,
    mode: 'daily',
    rightRoleTitle: `Wali Kelas ${options.className}`,
    printDate
  });

  applyPageFooters(doc, printDate);

  const dateKey = `${options.date.getFullYear()}-${String(options.date.getMonth() + 1).padStart(2, '0')}-${String(options.date.getDate()).padStart(2, '0')}`;
  savePdfDocument(doc, `Rekap-Presensi-Harian_${dateKey}.pdf`);
}

export function downloadWeeklyAttendancePdf(options: WeeklyPdfOptions): void {
  const doc = createPdf();
  const printDate = new Date();

  options.weeks.forEach((week, weekIndex) => {
    if (weekIndex > 0) doc.addPage();
    const firstDate = formatShortDate(week.dates[0]);
    const lastDate = formatShortDate(week.dates[week.dates.length - 1]);

    renderReportSection(doc, {
      title: 'REKAPITULASI PRESENSI MINGGUAN',
      className: options.className,
      academicYear: options.academicYear,
      metadataRows: [
        {
          leftLabel: 'Minggu / Bulan',
          leftValue: `Minggu Ke-${week.weekNumber} (${week.monthName} ${week.year})`,
          rightLabel: 'Periode',
          rightValue: `${firstDate} s.d. ${lastDate}`
        }
      ],
      groupTitle: 'Rekap Presensi Mingguan',
      students: week.students,
      mode: 'numeric',
      rightRoleTitle: `Wali Kelas ${options.className}`,
      printDate
    });
  });

  applyPageFooters(doc, printDate);

  savePdfDocument(doc, `Rekap-Presensi-Mingguan_${options.startDate}-sd-${options.endDate}.pdf`);
}

export function downloadSubjectAttendancePdf(options: SubjectPdfOptions): void {
  const doc = createPdf();
  const printDate = new Date();

  renderReportSection(doc, {
    title: 'REKAPITULASI PRESENSI MATA PELAJARAN',
    className: options.className,
    academicYear: options.academicYear,
    metadataRows: [
      {
        leftLabel: 'Mata Pelajaran',
        leftValue: options.subjectName,
        rightLabel: 'Guru Pengampu',
        rightValue: options.teacherName
      },
      {
        leftLabel: 'Periode',
        leftValue: `${options.startDate} s.d. ${options.endDate}`,
        rightLabel: 'Total Pertemuan',
        rightValue: `${options.totalMeetings} Pertemuan`
      }
    ],
    groupTitle: 'Rekap Kehadiran Mapel',
    students: options.students,
    mode: 'numeric',
    rightRoleTitle: 'Guru Mata Pelajaran',
    rightSignerName: options.teacherName,
    printDate
  });

  applyPageFooters(doc, printDate);

  const safeSubject = options.subjectName.replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '');
  savePdfDocument(
    doc,
    `Rekap-Mapel_${safeSubject || 'Mapel'}_${options.className}_${options.startDate}-sd-${options.endDate}.pdf`
  );
}
