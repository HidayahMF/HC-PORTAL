# Leave Log Excel Export Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Export `/hris/leave/log` rows to `.xlsx`.

**Architecture:** Add backend endpoint using existing `service.transactions` and ExcelJS; frontend button requests the workbook for selected dates.

**Tech Stack:** Existing Express, React, ExcelJS.

**Spec:** `docs/superpowers/specs/2026-12-07-leave-log-excel-export-design.md`

## Global Constraints
- Export all rows displayed for selected date range.
- Preserve current log and actions; add no dependencies.
- Workbook columns: Tanggal, NIP, Nama, Bagian, Jenis-Cuti, Remark.

## Review Focus
- Date range passed to endpoint; workbook matches visible data.
- Empty list; export button disabled.
- API error; busy state resets and error is visible.
- Workbook response declares `.xlsx` MIME type and filename.

---

### Task 1: Leave log export endpoint and UI

**Files:**
- Modify: `backend/src/modules/hris/modules/leave/routes.js`
- Create: `backend/src/modules/hris/modules/leave/export.js`
- Modify: `frontend/src/modules/hris/pages/leave/LeaveLog.jsx`
- Test: `backend/test/unit/leave-export.test.js`

**Interfaces:**
- Endpoint: `GET /leave/transactions/export?DateStart=YYYY-MM-DD&DateEnd=YYYY-MM-DD`
- Workbook builder: `createLeaveWorkbook(rows)` in `backend/src/modules/hris/modules/leave/export.js`.
- Export rows source: `service.transactions(req.query)`.

- [ ] **Step 1: Write the failing workbook test**

Test `createLeaveWorkbook` with one representative row. Assert worksheet `Leave Log` headers exactly match `Tanggal`, `NIP`, `Nama`, `Bagian`, `Jenis-Cuti`, `Remark`; assert row cells map from `DATE`, `NIP`, `Name`, `NamaDepartemen`, `Jenis-Cuti`, `Remark`.

- [ ] **Step 2: Verify test fails**

Run: `node --test test/unit/leave-export.test.js` from `backend/`.
Expected: FAIL because `export.js` / `createLeaveWorkbook` does not exist.

- [ ] **Step 3: Implement workbook and route**

Implement `createLeaveWorkbook(rows)` with ExcelJS; add `GET /transactions/export` under the existing leave router. Return `.xlsx` MIME type and dated attachment filename; rows come from `service.transactions(req.query)`.

- [ ] **Step 4: Verify workbook test passes**

Run: `node --test test/unit/leave-export.test.js` from `backend/`.
Expected: PASS.

- [ ] **Step 5: Add frontend export action**

In `LeaveLog.jsx`, request `/leave/transactions/export` with `DateStart` and `DateEnd`; download `.xlsx`. Disable while loading/exporting or when no rows exist; display errors using existing `errMsg` and clear busy state in `finally`.

- [ ] **Step 6: Run full verification**

Run `npm test` in `backend/` and `npm run build` in `frontend/`.
Expected: both exit 0.
