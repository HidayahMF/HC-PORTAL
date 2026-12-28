const test = require('node:test');
const assert = require('node:assert/strict');
const XLSX = require('xlsx');
const { createLeaveWorkbook, createLeaveXlsBuffer } = require('../../src/modules/hris/modules/leave/export.js');

test('leave xls buffer is a BIFF8 workbook with the same columns', () => {
  const buffer = createLeaveXlsBuffer([{
    DATE: new Date('2026-12-07T00:00:00.000Z'),
    NIP: '001',
    Name: 'Ayu',
    NamaDepartemen: 'HR',
    'Jenis-Cuti': 'Tahunan',
    Remark: 'Cuti keluarga',
  }]);
  // Signature OLE2 (.xls) = D0 CF 11 E0
  assert.deepEqual([...buffer.subarray(0, 4)], [0xd0, 0xcf, 0x11, 0xe0]);
  const sheet = XLSX.read(buffer, { type: 'buffer' }).Sheets['Leave Log'];
  assert.deepEqual(XLSX.utils.sheet_to_json(sheet, { header: 1 }), [
    ['Tanggal', 'NIP', 'Nama', 'Bagian', 'Jenis-Cuti', 'Remark'],
    ['2026-12-07', '001', 'Ayu', 'HR', 'Tahunan', 'Cuti keluarga'],
  ]);
});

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
