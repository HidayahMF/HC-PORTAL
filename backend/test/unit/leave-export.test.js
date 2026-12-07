const test = require('node:test');
const assert = require('node:assert/strict');
const { createLeaveWorkbook } = require('../../src/modules/hris/modules/leave/export.js');

test('leave workbook maps log fields into the expected columns', () => {
  const workbook = createLeaveWorkbook([{
    DATE: new Date('2026-12-07T00:00:00.000Z'),
    NIP: '001',
    Name: 'Ayu',
    NamaDepartemen: 'HR',
    'Jenis-Cuti': 'Tahunan',
    Remark: 'Cuti keluarga',
  }]);
  const sheet = workbook.getWorksheet('Leave Log');
  assert.deepEqual(sheet.getRow(1).values.slice(1), ['Tanggal', 'NIP', 'Nama', 'Bagian', 'Jenis-Cuti', 'Remark']);
  assert.deepEqual(sheet.getRow(2).values.slice(1), ['2026-12-07', '001', 'Ayu', 'HR', 'Tahunan', 'Cuti keluarga']);
});
