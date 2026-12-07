# Leave Log Excel Export Design

- **Intent:** Add `.xlsx` export to `/hris/leave/log` for the selected date range.
- **Goals:** Export the same rows displayed in the log, with columns Tanggal, NIP, Nama, Bagian, Jenis-Cuti, Remark.
- **Non-goals:** New search/filter UI, unrelated leave actions, new dependencies.
- **Approaches:** Generate workbook in browser (not aligned with existing backend export convention); backend endpoint with existing ExcelJS dependency (selected; consistent with permit export).
- **Constraints:** Keep current date filtering and page behavior. Export all displayed rows for `DateStart`/`DateEnd`.
