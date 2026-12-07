const ExcelJS = require('exceljs');

function createPermitWorkbook(rows) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'HC Portal HRIS';
  workbook.created = new Date();
  const sheet = workbook.addWorksheet('Permit');
  sheet.columns = [
    { header: 'NIP', key: 'NIP', width: 16 },
    { header: 'Nama', key: 'Name', width: 28 },
    { header: 'Tanggal Mulai', key: 'StartDate', width: 16 },
    { header: 'Tanggal Selesai', key: 'EndDate', width: 16 },
    { header: 'Type', key: 'Type', width: 18 },
    { header: 'Group', key: 'Group', width: 18 },
    { header: 'Sub Group', key: 'SubGroup', width: 22 },
    { header: 'Days', key: 'NumDays', width: 10 },
    { header: 'Status', key: 'Status', width: 16 },
    { header: 'Description', key: 'Description', width: 40 },
  ];
  const formatDate = (value) => value instanceof Date ? value.toISOString().slice(0, 10) : value ? String(value).slice(0, 10) : '';
  for (const row of rows) {
    sheet.addRow({ NIP: row.NIP, Name: row.Name, StartDate: formatDate(row.ProposeStartDate), EndDate: formatDate(row.ProposeEndDate), Type: row.Type, Group: row.Group, SubGroup: row.SubGroup, NumDays: row.NumDays, Status: row.Status, Description: row.Description });
  }
  sheet.getRow(1).font = { bold: true };
  sheet.autoFilter = { from: 'A1', to: 'J1' };
  sheet.views = [{ state: 'frozen', ySplit: 1 }];
  return workbook;
}

module.exports = { createPermitWorkbook };
