const test = require('node:test');
const assert = require('node:assert/strict');
const XLSX = require('xlsx');
const { createLeaveWorkbook, createLeaveXlsBuffer, formatDate } = require('../../src/modules/hris/modules/leave/export.js');

// Bentuk baris seperti yang dikembalikan service.transactions (DATE sudah dd/mm/yyyy).
const sampleRow = {
  DATE: '07/12/2026',
  NIP: '001',
  Name: 'Ayu',
  NamaDepartemen: 'HR',
  'Jenis-Cuti': 'Tahunan',
  Remark: 'Cuti keluarga',
};

test('formatDate returns "dd mm yyyy" text for dates and converts service dd/mm/yyyy strings', () => {
  assert.equal(formatDate(new Date(2026, 11, 7)), '07 12 2026');
  assert.equal(formatDate('07/12/2026'), '07 12 2026');
  assert.equal(formatDate('07 12 2026'), '07 12 2026');
  assert.equal(formatDate(null), '');
  assert.equal(formatDate(new Date('invalid')), '');
});

test('leave workbook maps log fields into the expected columns', () => {
  const workbook = createLeaveWorkbook([sampleRow]);
  const sheet = workbook.getWorksheet('Leave Log');
  assert.deepEqual(sheet.getRow(1).values.slice(1), ['Tanggal', 'NIP', 'Nama', 'Bagian', 'Jenis-Cuti', 'Remark']);
  assert.deepEqual(sheet.getRow(2).values.slice(1), ['07 12 2026', '001', 'Ayu', 'HR', 'Tahunan', 'Cuti keluarga']);
});

test('leave workbook writes the date column as text so edits do not convert it', () => {
  const sheet = createLeaveWorkbook([sampleRow]).getWorksheet('Leave Log');
  const dateCell = sheet.getRow(2).getCell(1);
  assert.equal(typeof dateCell.value, 'string');
  assert.equal(dateCell.numFmt, '@');
  assert.equal(sheet.getColumn(1).numFmt, '@');
});

test('leave xls buffer is a BIFF8 workbook with the same columns', () => {
  const buffer = createLeaveXlsBuffer([sampleRow]);
  // Signature OLE2 (.xls) = D0 CF 11 E0
  assert.deepEqual([...buffer.subarray(0, 4)], [0xd0, 0xcf, 0x11, 0xe0]);
  const sheet = XLSX.read(buffer, { type: 'buffer' }).Sheets['Leave Log'];
  assert.deepEqual(XLSX.utils.sheet_to_json(sheet, { header: 1 }), [
    ['Tanggal', 'NIP', 'Nama', 'Bagian', 'Jenis-Cuti', 'Remark'],
    ['07 12 2026', '001', 'Ayu', 'HR', 'Tahunan', 'Cuti keluarga'],
  ]);
  assert.equal(sheet.A2.t, 's');
});
