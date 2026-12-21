const { Router } = require('express');
const { asyncHandler, httpError } = require('../../lib/http.js');
const service = require('./service.js');
const { createEmployeeWorkbook, createEmployeePdf } = require('./export.js');

/* Padanan modul export di hris.php (data_employ, emp_datatable). */
function exportRouter() {
  const r = Router();

  // hris/emp_datatable()
  r.get(
    '/employees',
    asyncHandler(async (req, res) => {
      res.json({ data: await service.getEmployees(req.query.q) });
    })
  );

  // Export Excel (.xlsx) atau PDF untuk data karyawan dengan filter keyword yang sama.
  r.get(
    '/employees/export',
    asyncHandler(async (req, res) => {
      const format = String(req.query.format ?? '').toLowerCase();
      if (!['xlsx', 'pdf'].includes(format)) throw httpError(400, 'format harus xlsx atau pdf');
      const rows = await service.getEmployees(req.query.q);
      const stamp = new Date().toISOString().slice(0, 10);

      if (format === 'xlsx') {
        const workbook = createEmployeeWorkbook(rows);
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename="employees-${stamp}.xlsx"`);
        await workbook.xlsx.write(res);
        res.end();
        return;
      }

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="employees-${stamp}.pdf"`);
      const doc = createEmployeePdf(rows);
      doc.pipe(res);
      doc.end();
    })
  );

  r.post('/employees/deactivate', asyncHandler(async (req, res) => {
    const { action = 'deactivate', nips, reason } = req.body || {};
    if (!['deactivate', 'activate'].includes(action) || !Array.isArray(nips) || nips.some((nip) => typeof nip !== 'string' || !nip.trim()) || (action === 'deactivate' && typeof reason !== 'string')) {
      throw httpError(400, 'action, nips, dan reason tidak valid');
    }
    res.json({ success: true, ...(await service.deactivateEmployees(action, nips, reason, req.user?.sub)) });
  }));

  // hris/data_employ(): hanya menampilkan view hris/data_emp, tanpa query data.
  r.get('/employees/raw', (_req, res) => res.json({ data: [] }));

  return r;
}

module.exports = { exportRouter };
