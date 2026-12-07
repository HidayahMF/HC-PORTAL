const test = require('node:test');
const assert = require('node:assert/strict');
const { createPermitWorkbook } = require('../../src/modules/hris/modules/permit/export.js');

test('permit workbook includes the export columns and filtered rows', async () => {
  const workbook = createPermitWorkbook([{ NIP: '001', Name: 'Ayu', ProposeStartDate: new Date('2026-12-01'), ProposeEndDate: new Date('2026-12-02'), Type: 'Izin', Group: 'A', SubGroup: 'B', NumDays: 2, Status: 'Approved', Description: 'Keperluan' }]);
  const sheet = workbook.getWorksheet('Permit');
  assert.deepEqual(sheet.getRow(1).values.slice(1), ['NIP', 'Nama', 'Tanggal Mulai', 'Tanggal Selesai', 'Type', 'Group', 'Sub Group', 'Days', 'Status', 'Description']);
  assert.deepEqual(sheet.getRow(2).values.slice(1), ['001', 'Ayu', '2026-12-01', '2026-12-02', 'Izin', 'A', 'B', 2, 'Approved', 'Keperluan']);
});
