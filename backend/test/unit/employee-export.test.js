const test = require('node:test');
const assert = require('node:assert/strict');
const { createEmployeeWorkbook, createEmployeePdf } = require('../../src/modules/hris/modules/export/export.js');

const sample = (i) => ({
  NIP: `00${i}`,
  Name: `Karyawan ${i}`,
  is_Active: i % 2 ? '1' : '0',
  DivisionName: 'Finance',
  Departemen: 'Accounting',
  Jobtitle: 'Staff',
  CategoryName: 'Umum',
  Status: 'Tetap',
  WorkingDate: '2026/01/05',
  NIK: '3201',
  NPWP: '',
  BirthDate: '1990/02/01',
  EducationArchive: 'S1',
  Address: 'Jl. Contoh 1',
  Phone: '0812',
  StatusPajak: 'TK',
});

test('employee workbook maps rows into the expected columns', () => {
  const workbook = createEmployeeWorkbook([sample(1)]);
  const sheet = workbook.getWorksheet('Employee');
  assert.equal(sheet.getRow(1).values[1], 'NIP');
  assert.equal(sheet.getRow(1).values[7], 'Status HRIS');
  assert.equal(sheet.getRow(2).values[1], '001');
  assert.equal(sheet.getRow(2).values[2], 'Karyawan 1');
  assert.equal(sheet.getRow(2).values[7], 'Aktif');
});

test('employee pdf renders a valid document with multiple pages for large data', async () => {
  const rows = Array.from({ length: 120 }, (_, i) => sample(i));
  const doc = createEmployeePdf(rows);
  const chunks = [];
  await new Promise((resolve, reject) => {
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', resolve);
    doc.on('error', reject);
    doc.end();
  });
  const buffer = Buffer.concat(chunks);
  assert.equal(buffer.subarray(0, 4).toString('ascii'), '%PDF');
  const pages = buffer.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || [];
  assert.ok(pages.length > 1, `expected multiple pages, got ${pages.length}`);
});
