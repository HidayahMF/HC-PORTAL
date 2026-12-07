const { Router } = require('express');
const { asyncHandler } = require('../../lib/http.js');
const service = require('./service.js');
const { createPermitWorkbook } = require('./export.js');

function permitRouter() {
  const r = Router();

  r.get(
    '/',
    asyncHandler(async (req, res) => {
      res.json(await service.transactions(req.query));
    })
  );

  // Special leave = permit dengan IdType = 2 pada hris_Permit_SubGroup.
  r.get(
    '/export',
    asyncHandler(async (req, res) => {
      const rows = await service.transactions(req.query);
      const term = String(req.query.q || '').trim().toLowerCase();
      const filtered = term ? rows.filter((row) => String(row.NIP ?? '').trim().toLowerCase().includes(term) || String(row.Name ?? '').trim().toLowerCase().includes(term)) : rows;
      const workbook = createPermitWorkbook(filtered);
      const stamp = new Date().toISOString().slice(0, 10);
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename="permit-${stamp}.xlsx"`);
      await workbook.xlsx.write(res);
      res.end();
    })
  );

  r.get(
    '/special',
    asyncHandler(async (req, res) => {
      res.json(await service.transactions({ ...req.query, idType: 2 }));
    })
  );

  return r;
}

module.exports = { permitRouter };
