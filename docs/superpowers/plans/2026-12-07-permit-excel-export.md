# Permit Excel Export Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Export filtered `/hris/permit` rows as `.xlsx`.

**Architecture:** Backend permit route queries via existing service and streams an ExcelJS workbook. Frontend button requests the export with selected dates and current search term.

**Tech Stack:** Existing Express, React, ExcelJS.

**Spec:** `docs/superpowers/specs/2026-12-07-permit-excel-export-design.md`

## Global Constraints
- Reuse existing ExcelJS dependency and export conventions.
- Include only rows matching selected date range and current name/NIP search.
- Add no dependencies; preserve existing UI behavior.

## Review Focus
- Search text encoding and empty search; export remains valid and matches displayed rows.
- Date range changes; exported workbook reflects selected range.
- Empty filtered result; UI prevents an empty export.
- Workbook response headers and filename correctly identify `.xlsx`.
- API failure; show error and restore button state.

---

### Task 1: Permit export endpoint and UI

**Files:**
- Modify: `backend/src/modules/hris/modules/permit/routes.js`
- Modify: `frontend/src/modules/hris/pages/permit/Permit.jsx`

**Interfaces:**
- Endpoint: `GET /permit/export?DateStart=YYYY-MM-DD&DateEnd=YYYY-MM-DD&q=...`
- Uses `service.transactions({ DateStart, DateEnd })`; search filtering follows existing NIP/name matching semantics.
- Returns ExcelJS workbook named `permit-YYYY-MM-DD.xlsx` with existing table columns.

- [ ] Add endpoint and UI download action.
- [ ] Verify backend and frontend build/typecheck commands pass.
