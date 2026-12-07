const ExcelJS = require('exceljs');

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

module.exports = { createLeaveWorkbook };
