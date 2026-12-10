import { jsPDF } from 'jspdf';
import type { SiswaRekapStat } from '../types';

type ReportStatus = 'Hadir' | 'Izin' | 'Sakit' | 'Alpa';

const reportStatuses: ReportStatus[] = ['Hadir', 'Izin', 'Sakit', 'Alpa'];
const statusColors: Record<ReportStatus, [number, number, number]> = {
  Hadir: [134, 239, 172],
  Izin: [253, 224, 71],
  Sakit: [147, 197, 253],
  Alpa: [248, 113, 113]
};
const pageWidth = 297;
const pageHeight = 210;
const bottomMargin = 8;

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

const dailyWidths = [10, 78, 16, 20, 20, 20, 20, 24, 50];

function createPdf(): jsPDF {
  return new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
}

function formatLongDate(date: Date): string {
  return date.toLocaleDateString('id-ID', {
    weekday: 'long',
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

function getEvaluation(persentase: number): string {
  return persentase < 75 ? 'Perlu Perhatian (<75%)' : 'Baik';
}

function setCellStyle(doc: jsPDF, fontSize: number, bold: boolean, textColor: [number, number, number] = [17, 24, 39]): void {
  doc.setFont('helvetica', bold ? 'bold' : 'normal');
  doc.setFontSize(fontSize);
  doc.setTextColor(...textColor);
}

function drawCell(
  doc: jsPDF,
  x: number,
  y: number,
  width: number,
  height: number,
  value: string,
  options: {
    fill?: [number, number, number];
    fontSize?: number;
    bold?: boolean;
    align?: 'left' | 'center' | 'right';
  } = {}
): void {
  const { fill = [255, 255, 255], fontSize = 6.5, bold = false, align = 'center' } = options;
  doc.setDrawColor(55, 65, 81);
  doc.setLineWidth(0.15);
  doc.setFillColor(...fill);
  doc.rect(x, y, width, height, 'FD');
  setCellStyle(doc, fontSize, bold);

  const padding = 1.2;
  const textWidth = Math.max(width - padding * 2, 1);
  const lines = doc.splitTextToSize(value, textWidth);
  const lineHeight = fontSize * 0.3528 * 1.15;
  const textHeight = lines.length * lineHeight;
  const textX = align === 'left' ? x + padding : align === 'right' ? x + width - padding : x + width / 2;
  const baseline = y + (height - textHeight) / 2 + lineHeight * 0.78;
  doc.text(lines, textX, baseline, { align, maxWidth: textWidth });
}

function drawCheck(doc: jsPDF, x: number, y: number, width: number, height: number): void {
  doc.setDrawColor(17, 24, 39);
  doc.setLineWidth(0.55);
  doc.line(x + width * 0.36, y + height * 0.52, x + width * 0.47, y + height * 0.66);
  doc.line(x + width * 0.47, y + height * 0.66, x + width * 0.68, y + height * 0.34);
}

function drawTitle(
  doc: jsPDF,
  title: string,
  className: string,
  academicYear: string,
  metadata: string
): number {
  doc.setTextColor(17, 24, 39);
  setCellStyle(doc, 11, true);
  doc.text(title, pageWidth / 2, 11, { align: 'center' });
  setCellStyle(doc, 8.5, true);
  doc.text(`KELAS ${className} TAHUN AJARAN ${academicYear}`, pageWidth / 2, 16, { align: 'center' });
  setCellStyle(doc, 8, true);
  doc.text('SMP NEGERI 18 PADANG', pageWidth / 2, 21, { align: 'center' });
  setCellStyle(doc, 7.5, false);
  doc.text(metadata, 9, 29);
  return 32;
}

function drawStatusHeaders(doc: jsPDF, x: number, y: number, width: number, height: number, fontSize: number): void {
  reportStatuses.forEach((status, index) => {
    drawCell(doc, x + index * width, y, width, height, status, {
      fill: statusColors[status],
      fontSize,
      bold: true
    });
  });
}

function drawAttendanceTableHeader(doc: jsPDF, x: number, y: number, groupTitle: string): number {
  const headerTopHeight = 5.5;
  const headerBottomHeight = 5.5;
  let columnX = x;

  for (const [index, label] of ['No.', 'Nama Siswa', 'Kelas'].entries()) {
    const width = dailyWidths[index];
    drawCell(doc, columnX, y, width, headerTopHeight + headerBottomHeight, label, {
      fill: [219, 234, 254],
      fontSize: 7,
      bold: true
    });
    columnX += width;
  }

  const statusWidth = dailyWidths.slice(3, 7).reduce((sum, width) => sum + width, 0);
  drawCell(doc, columnX, y, statusWidth, headerTopHeight, groupTitle, {
    fill: [219, 234, 254],
    fontSize: 7,
    bold: true
  });
  drawStatusHeaders(doc, columnX, y + headerTopHeight, dailyWidths[3], headerBottomHeight, 6.5);
  columnX += statusWidth;

  for (const [index, label] of ['% Kehadiran', 'Status Evaluasi'].entries()) {
    const width = dailyWidths[index + 7];
    drawCell(doc, columnX, y, width, headerTopHeight + headerBottomHeight, label, {
      fill: [219, 234, 254],
      fontSize: 7,
      bold: true
    });
    columnX += width;
  }

  return y + headerTopHeight + headerBottomHeight;
}

function drawDailyStudentRow(
  doc: jsPDF,
  x: number,
  y: number,
  student: SiswaRekapStat,
  rowNumber: number,
  className: string
): number {
  const rowHeight = 4.6;
  const fields = [
    { value: String(rowNumber), width: dailyWidths[0], align: 'center' as const },
    { value: student.nama, width: dailyWidths[1], align: 'left' as const },
    { value: className, width: dailyWidths[2], align: 'center' as const }
  ];
  let columnX = x;
  fields.forEach((field) => {
    drawCell(doc, columnX, y, field.width, rowHeight, field.value, {
      fontSize: 6.2,
      align: field.align
    });
    columnX += field.width;
  });

  const attendanceCounts: Record<ReportStatus, number> = {
    Hadir: student.hadir,
    Izin: student.izin,
    Sakit: student.sakit,
    Alpa: student.alpa
  };
  reportStatuses.forEach((status, index) => {
    const cellX = columnX + index * dailyWidths[3];
    drawCell(doc, cellX, y, dailyWidths[3], rowHeight, '');
    if (attendanceCounts[status] > 0) drawCheck(doc, cellX, y, dailyWidths[3], rowHeight);
  });
  columnX += dailyWidths.slice(3, 7).reduce((sum, width) => sum + width, 0);

  const summary = [
    { value: `${student.persenHadir}%`, width: dailyWidths[7] },
    { value: getEvaluation(student.persenHadir), width: dailyWidths[8] }
  ];
  summary.forEach((field) => {
    drawCell(doc, columnX, y, field.width, rowHeight, field.value, { fontSize: 6.2 });
    columnX += field.width;
  });
  return rowHeight;
}

function drawWeeklyStudentRow(
  doc: jsPDF,
  x: number,
  y: number,
  student: SiswaRekapStat,
  rowNumber: number,
  className: string
): number {
  const rowHeight = 4.6;
  const fields = [
    { value: String(rowNumber), width: dailyWidths[0], align: 'center' as const },
    { value: student.nama, width: dailyWidths[1], align: 'left' as const },
    { value: className, width: dailyWidths[2], align: 'center' as const }
  ];
  let columnX = x;
  fields.forEach((field) => {
    drawCell(doc, columnX, y, field.width, rowHeight, field.value, {
      fontSize: 6.2,
      align: field.align
    });
    columnX += field.width;
  });

  const attendanceCounts: Record<ReportStatus, number> = {
    Hadir: student.hadir,
    Izin: student.izin,
    Sakit: student.sakit,
    Alpa: student.alpa
  };
  reportStatuses.forEach((status, index) => {
    drawCell(doc, columnX, y, dailyWidths[index + 3], rowHeight, String(attendanceCounts[status]), { fontSize: 6.2 });
    columnX += dailyWidths[index + 3];
  });

  const summary = [
    { value: `${student.persenHadir}%`, width: dailyWidths[7] },
    { value: getEvaluation(student.persenHadir), width: dailyWidths[8] }
  ];
  summary.forEach((field) => {
    drawCell(doc, columnX, y, field.width, rowHeight, field.value, { fontSize: 6.2 });
    columnX += field.width;
  });
  return rowHeight;
}

function drawDailyPageHeader(
  doc: jsPDF,
  options: DailyPdfOptions,
  startY: number
): number {
  const metadata = `Hari/Tanggal: ${formatLongDate(options.date)}`;
  const titleY = drawTitle(doc, 'REKAP PRESENSI (HARIAN)', options.className, options.academicYear, metadata);
  return drawAttendanceTableHeader(doc, (pageWidth - dailyWidths.reduce((sum, width) => sum + width, 0)) / 2, Math.max(startY, titleY), 'Status Presensi');
}

export function downloadDailyAttendancePdf(options: DailyPdfOptions): void {
  const doc = createPdf();
  const tableX = (pageWidth - dailyWidths.reduce((sum, width) => sum + width, 0)) / 2;
  let y = drawDailyPageHeader(doc, options, 32);

  options.students.forEach((student, index) => {
    if (y + 4.6 > pageHeight - bottomMargin) {
      doc.addPage();
      y = drawDailyPageHeader(doc, options, 32);
    }
    y += drawDailyStudentRow(doc, tableX, y, student, index + 1, options.className);
  });

  const dateKey = `${options.date.getFullYear()}-${String(options.date.getMonth() + 1).padStart(2, '0')}-${String(options.date.getDate()).padStart(2, '0')}`;
  doc.save(`Rekap-Presensi-Harian_${dateKey}.pdf`);
}

function drawWeeklyPageHeader(
  doc: jsPDF,
  options: WeeklyPdfOptions,
  week: WeeklyPdfPage
): number {
  const firstDate = formatShortDate(week.dates[0]);
  const lastDate = formatShortDate(week.dates[week.dates.length - 1]);
  const metadata = `Minggu Ke-: ${week.weekNumber}    Bulan: ${week.monthName}    Tahun: ${week.year}    Periode: ${firstDate} - ${lastDate}`;
  const titleY = drawTitle(doc, 'REKAP PRESENSI (MINGGUAN)', options.className, options.academicYear, metadata);
  const tableX = (pageWidth - dailyWidths.reduce((sum, width) => sum + width, 0)) / 2;
  return drawAttendanceTableHeader(doc, tableX, titleY, 'Jumlah Presensi Mingguan');
}

export function downloadWeeklyAttendancePdf(options: WeeklyPdfOptions): void {
  const doc = createPdf();

  options.weeks.forEach((week, weekIndex) => {
    if (weekIndex > 0) doc.addPage();
    let y = drawWeeklyPageHeader(doc, options, week);
    const tableX = (pageWidth - dailyWidths.reduce((sum, width) => sum + width, 0)) / 2;

    week.students.forEach((student, index) => {
      if (y + 4.6 > pageHeight - bottomMargin) {
        doc.addPage();
        y = drawWeeklyPageHeader(doc, options, week);
      }
      y += drawWeeklyStudentRow(
        doc,
        tableX,
        y,
        student,
        index + 1,
        options.className
      );
    });
  });

  doc.save(`Rekap-Presensi-Mingguan_${options.startDate}-sd-${options.endDate}.pdf`);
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

function drawSubjectPageHeader(doc: jsPDF, options: SubjectPdfOptions): number {
  const metadata = `Mata Pelajaran: ${options.subjectName}    Guru: ${options.teacherName}    Pertemuan: ${options.totalMeetings}    Periode: ${options.startDate} s.d. ${options.endDate}`;
  const titleY = drawTitle(
    doc,
    'REKAP PRESENSI MATA PELAJARAN',
    options.className,
    options.academicYear,
    metadata
  );
  const tableX = (pageWidth - dailyWidths.reduce((sum, width) => sum + width, 0)) / 2;
  return drawAttendanceTableHeader(doc, tableX, titleY, 'Jumlah Kehadiran Mapel');
}

export function downloadSubjectAttendancePdf(options: SubjectPdfOptions): void {
  const doc = createPdf();
  const tableX = (pageWidth - dailyWidths.reduce((sum, width) => sum + width, 0)) / 2;
  let y = drawSubjectPageHeader(doc, options);

  options.students.forEach((student, index) => {
    if (y + 4.6 > pageHeight - bottomMargin) {
      doc.addPage();
      y = drawSubjectPageHeader(doc, options);
    }
    y += drawWeeklyStudentRow(doc, tableX, y, student, index + 1, options.className);
  });

  const safeSubject = options.subjectName.replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '');
  doc.save(
    `Rekap-Mapel_${safeSubject || 'Mapel'}_${options.className}_${options.startDate}-sd-${options.endDate}.pdf`
  );
}
