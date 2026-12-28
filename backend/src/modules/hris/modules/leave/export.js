const ExcelJS = require('exceljs');
const XLSX = require('xlsx');

const LEAVE_HEADERS = ['Tanggal', 'NIP', 'Nama', 'Bagian', 'Jenis-Cuti', 'Remark'];
const LEAVE_KEYS = ['DATE', 'NIP', 'Name', 'NamaDepartemen', 'Jenis-Cuti', 'Remark'];

/* Format .xls (BIFF8) lewat SheetJS; ExcelJS hanya menulis .xlsx. */
function createLeaveXlsBuffer(rows) {
  const data = [
    LEAVE_HEADERS,
    ...rows.map((row) => {
      const date = row.DATE instanceof Date ? row.DATE.toISOString().slice(0, 10) : row.DATE;
      return LEAVE_KEYS.map((key) => (key === 'DATE' ? date : row[key] ?? ''));
    }),
  ];
  const sheet = XLSX.utils.aoa_to_sheet(data);
  sheet['!cols'] = [16, 16, 28, 24, 20, 40].map((wch) => ({ wch }));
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
    { header: 'Tanggal', key: 'DATE', width: 16 },
    { header: 'NIP', key: 'NIP', width: 16 },
    { header: 'Nama', key: 'Name', width: 28 },
    { header: 'Bagian', key: 'NamaDepartemen', width: 24 },
    { header: 'Jenis-Cuti', key: 'Jenis-Cuti', width: 20 },
    { header: 'Remark', key: 'Remark', width: 40 },
  ];
  for (const row of rows) {
    sheet.addRow({ ...row, DATE: row.DATE instanceof Date ? row.DATE.toISOString().slice(0, 10) : row.DATE });
  }
  sheet.getRow(1).font = { bold: true };
  sheet.autoFilter = { from: 'A1', to: 'F1' };
  sheet.views = [{ state: 'frozen', ySplit: 1 }];
  return workbook;
}

module.exports = { createLeaveWorkbook, createLeaveXlsBuffer };
