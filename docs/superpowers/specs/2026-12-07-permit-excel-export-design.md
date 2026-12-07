# Permit Excel Export Design

- **Intent:** Add an `.xlsx` export button to `/hris/permit`; export the rows currently visible after date-range and name/NIP filtering.
- **Goals:** Reuse the backend's existing ExcelJS pattern; include the permit table columns; preserve the current UI and behavior otherwise.
- **Non-goals:** CSV export, separate export filters, frontend Excel generation, new dependencies.
- **Approaches:** Browser-generated workbook would add a frontend dependency; CSV would not satisfy the requested `.xlsx`. Use a backend endpoint, recommended and selected, reusing the existing ExcelJS dependency and backend export pattern.
- **Constraints:** Keep selected `DateStart`/`DateEnd`; pass current search term to the endpoint; export the matching rows; follow existing route, service, and button conventions.
- **Implementation calls:** Add a permit export endpoint that uses `service.transactions` and ExcelJS; add the HRIS UI button that downloads its workbook and disables it while loading or when no rows match.
