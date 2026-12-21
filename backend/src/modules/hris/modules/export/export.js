const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');

/* Kolom Excel mengikuti tabel "Data Employee Active" di frontend. */
const EMPLOYEE_COLUMNS = [
  { header: 'NIP', key: 'NIP', width: 16 },
  { header: 'Nama', key: 'Name', width: 28 },
  { header: 'Divisi', key: 'DivisionName', width: 20 },
  { header: 'Departemen', key: 'Departemen', width: 24 },
  { header: 'Jabatan', key: 'Jobtitle', width: 24 },
  { header: 'Kategori', key: 'CategoryName', width: 18 },
  { header: 'Status HRIS', key: 'HrisStatus', width: 14 },
  { header: 'Status', key: 'Status', width: 12 },
  { header: 'Tgl Masuk', key: 'WorkingDate', width: 14 },
  { header: 'NIK', key: 'NIK', width: 20 },
  { header: 'NPWP', key: 'NPWP', width: 24 },
  { header: 'Tgl Lahir', key: 'BirthDate', width: 14 },
  { header: 'Pendidikan', key: 'EducationArchive', width: 20 },
  { header: 'Alamat', key: 'Address', width: 40 },
  { header: 'Telepon', key: 'Phone', width: 16 },
  { header: 'Status Pajak', key: 'StatusPajak', width: 14 },
];

/* Kolom PDF dibuat lebih sedikit agar muat di kertas landscape. */
/* Total lebar 775pt, muat di A4 landscape dengan margin 30pt (782pt tersedia). */
const PDF_COLUMNS = [
  { header: 'NIP', key: 'NIP', width: 70 },
  { header: 'Nama', key: 'Name', width: 140 },
  { header: 'Divisi', key: 'DivisionName', width: 100 },
  { header: 'Departemen', key: 'Departemen', width: 120 },
  { header: 'Jabatan', key: 'Jobtitle', width: 140 },
  { header: 'Status', key: 'Status', width: 60 },
  { header: 'Tgl Masuk', key: 'WorkingDate', width: 75 },
  { header: 'HRIS', key: 'HrisStatus', width: 70 },
];

const withHrisStatus = (row) => ({
  ...row,
  HrisStatus: row.is_Active === '1' ? 'Aktif' : 'Tidak aktif',
});

const cell = (value) => (value === null || value === undefined ? '' : String(value).trim());

function createEmployeeWorkbook(rows) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'HC Portal HRIS';
  workbook.created = new Date();
  const sheet = workbook.addWorksheet('Employee');
  sheet.columns = EMPLOYEE_COLUMNS;
  for (const row of rows) sheet.addRow(withHrisStatus(row));
  sheet.getRow(1).font = { bold: true };
  sheet.autoFilter = { from: 'A1', to: { row: 1, column: EMPLOYEE_COLUMNS.length } };
  sheet.views = [{ state: 'frozen', ySplit: 1 }];
  return workbook;
}

/* Mengembalikan dokumen PDFKit yang belum di-end(); pemanggil yang mem-pipe dan menutupnya. */
function createEmployeePdf(rows, { generatedAt = new Date() } = {}) {
  const doc = new PDFDocument({ size: 'A4', layout: 'landscape', margin: 30, bufferPages: true });
  const left = doc.page.margins.left;
  const tableWidth = PDF_COLUMNS.reduce((sum, c) => sum + c.width, 0);
  const rowHeight = 16;
  const bottom = () => doc.page.height - doc.page.margins.bottom;

  const drawHeader = () => {
    let x = left;
    const y = doc.y;
    doc.save().rect(left, y, tableWidth, rowHeight).fill('#1f2a44').restore();
    doc.font('Helvetica-Bold').fontSize(8).fillColor('#ffffff');
    for (const col of PDF_COLUMNS) {
      doc.text(col.header, x + 4, y + 4, { width: col.width - 8, height: rowHeight, lineBreak: false, ellipsis: true });
      x += col.width;
    }
    doc.y = y + rowHeight;
    doc.fillColor('#000000');
  };

  doc.font('Helvetica-Bold').fontSize(13).text('Data Employee Active', { align: 'left' });
  doc.font('Helvetica').fontSize(8).fillColor('#555555')
    .text(`Total ${rows.length} karyawan • Dicetak ${generatedAt.toISOString().slice(0, 16).replace('T', ' ')} UTC`);
  doc.fillColor('#000000').moveDown(0.6);
  drawHeader();

  rows.forEach((raw, index) => {
    const row = withHrisStatus(raw);
    if (doc.y + rowHeight > bottom()) {
      doc.addPage();
      drawHeader();
    }
    const y = doc.y;
    if (index % 2 === 1) doc.save().rect(left, y, tableWidth, rowHeight).fill('#f3f5f9').restore();
    let x = left;
    doc.font('Helvetica').fontSize(8).fillColor('#000000');
    for (const col of PDF_COLUMNS) {
      doc.text(cell(row[col.key]), x + 4, y + 4, { width: col.width - 8, height: rowHeight, lineBreak: false, ellipsis: true });
      x += col.width;
    }
    doc.y = y + rowHeight;
  });

  /* Footer berada di area margin bawah; margin dikosongkan sementara agar PDFKit tidak menambah halaman baru. */
  const range = doc.bufferedPageRange();
  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i);
    const page = doc.page;
    const bottomMargin = page.margins.bottom;
    page.margins.bottom = 0;
    doc.font('Helvetica').fontSize(8).fillColor('#555555').text(
      `Halaman ${i + 1} dari ${range.count}`,
      left,
      page.height - bottomMargin / 2,
      { width: tableWidth, align: 'right', lineBreak: false }
    );
    page.margins.bottom = bottomMargin;
  }
  return doc;
}

module.exports = { createEmployeeWorkbook, createEmployeePdf, EMPLOYEE_COLUMNS, PDF_COLUMNS };
