const ExcelJS = require('exceljs');
const XLSX = require('xlsx');

const LEAVE_HEADERS = ['Tanggal', 'NIP', 'Nama', 'Bagian', 'Jenis-Cuti', 'Remark'];
const LEAVE_KEYS = ['DATE', 'NIP', 'Name', 'NamaDepartemen', 'Jenis-Cuti', 'Remark'];
const LEAVE_WIDTHS = [16, 16, 28, 24, 20, 40];

const pad = (n) => String(n).padStart(2, '0');

/* Tanggal ditulis sebagai teks "dd mm yyyy" (dipisah spasi).
   Teks (bukan tanggal Excel) supaya tidak diubah otomatis saat dibuka atau diedit. */
const formatDate = (v) => {
  if (v === null || v === undefined || v === '') return '';
  if (v instanceof Date) {
    if (Number.isNaN(v.getTime())) return '';
    return `${pad(v.getDate())} ${pad(v.getMonth() + 1)} ${v.getFullYear()}`;
  }
  const s = String(v).trim();
  // Service mengirim dd/mm/yyyy; ganti pemisahnya dengan spasi.
  const m = s.match(/^(\d{2})[/-](\d{2})[/-](\d{4})$/);
  return m ? `${m[1]} ${m[2]} ${m[3]}` : s;
};

/* Format .xls (BIFF8) lewat SheetJS; ExcelJS hanya menulis .xlsx. */
function createLeaveXlsBuffer(rows) {
  const data = [
    LEAVE_HEADERS,
    ...rows.map((row) => LEAVE_KEYS.map((key) => (key === 'DATE' ? formatDate(row.DATE) : row[key] ?? ''))),
  ];
  const sheet = XLSX.utils.aoa_to_sheet(data);
  // Format teks untuk kolom tanggal, supaya Excel tidak mengubahnya menjadi tanggal saat diedit.
  for (let r = 1; r < data.length; r++) {
    const cell = sheet[XLSX.utils.encode_cell({ r, c: 0 })];
    if (cell) cell.z = '@';
  }
  sheet['!cols'] = LEAVE_WIDTHS.map((wch) => ({ wch }));
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, 'Leave Log');
  return XLSX.write(workbook, { type: 'buffer', bookType: 'xls' });
}

function createLeaveWorkbook(rows) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'HC Portal HRIS';
  workbook.created = new Date();
  const sheet = workbook.addWorksheet('Leave Log');
  sheet.columns = [
    { header: 'Tanggal', key: 'DATE', width: LEAVE_WIDTHS[0] },
    { header: 'NIP', key: 'NIP', width: LEAVE_WIDTHS[1] },
    { header: 'Nama', key: 'Name', width: LEAVE_WIDTHS[2] },
    { header: 'Bagian', key: 'NamaDepartemen', width: LEAVE_WIDTHS[3] },
    { header: 'Jenis-Cuti', key: 'Jenis-Cuti', width: LEAVE_WIDTHS[4] },
    { header: 'Remark', key: 'Remark', width: LEAVE_WIDTHS[5] },
  ];
  // Kolom tanggal diformat Teks (@) agar entri baru yang diketik juga tetap teks.
  sheet.getColumn('DATE').numFmt = '@';
  for (const row of rows) {
    const added = sheet.addRow({ ...row, DATE: formatDate(row.DATE) });
    added.getCell('DATE').numFmt = '@';
  }
  sheet.getRow(1).font = { bold: true };
  sheet.autoFilter = { from: 'A1', to: 'F1' };
  sheet.views = [{ state: 'frozen', ySplit: 1 }];
  return workbook;
}

module.exports = { createLeaveWorkbook, createLeaveXlsBuffer, formatDate };
