# Jalali Date Check

A date-only roundtrip checker for Persian admissions forms and dashboards. Enter what the user selected, what the API actually saved (Gregorian `YYYY-MM-DD`), and optionally what the UI displayed afterward. The tool distinguishes a wrong API date from a display-only mismatch and rejects timestamp payloads rather than guessing their meaning.

## Use it

- **Offline browser preview:** open `Jalali-Date-Check-Preview.html`. Use the Persian presets or paste a Gregorian API date manually. The flawed timestamp example uses UTC midnight with a selected display zone to demonstrate the previous-day bug. No network, app integration, or user data.
- **CLI (Node 22.18+; no install required):** `npm run check -- fixtures/cases.json`.
- For your own fixtures pass a JSON file containing an array of `{jalali, apiDate, displayed?}` records. Persian, Arabic-Indic and Latin digits work in the Jalali fields; API fields must be canonical ASCII Gregorian dates. Each result is one JSON line; status code 0 = all pass, 1 = invalid or drift, 2 = bad fixture file.
- `npm test` runs the automated tests; `npm run build` rebuilds the single-file preview from its sources.

## Supported scope and sources

The first version only covers Iranian civil Jalali years **1403–1405**, Gregorian 2024-03-20 through 2027-03-20 inclusive. It uses official Nowruz date anchors, ordinary civil month lengths, and calculates Esfand's length from the next year's anchor. It rejects unsupported Jalali years rather than predicting them. (1406-01-01 is only the exclusive endpoint.)

Official calendars prepared by the University of Tehran Institute of Geophysics Calendar Center (some linked in mirrors of the institute's official PDFs):

- [1403, Farvardin table](https://shenasname.ir/wp-content/uploads/2023/12/Calendar-1403.pdf#page=4): 1403-01-01 = 2024-03-20.
- [1404, official calendar](https://iec-md.org/pdf/taghvim_1404.pdf): 1403-12-30 = 2025-03-20; 1404-01-01 = 2025-03-21.
- [1405, University of Tehran Calendar Center](https://calendar.ut.ac.ir/documents/2139738/7092644/Calendar-1405.pdf): 1405-01-01 = 2026-03-21.
- [1406, Farvardin table](https://kargozin.com/wp-content/uploads/2026/11/%D8%AA%D9%82%D9%88%DB%8C%D9%85-%D8%B1%D8%B3%D9%85%DB%8C-%D8%B3%D8%A7%D9%84-1406-%D9%87%D8%AC%D8%B1%DB%8C-%D8%B4%D9%85%D8%B3%DB%8C.pdf#page=3): 1406-01-01 = 2027-03-21.

[Plotly #7421](https://github.com/plotly/plotly.js/issues/7421) is a real-world report of disagreement about the 1403 leap day. It motivates the test; it is not used as the calendar authority. [Unicode ICU calendar guide](https://unicode-org.github.io/icu/userguide/datetime/calendar/) explains the independent Persian calendar used for corroboration in the exhaustive test, not the source of the official anchors.

The project has no framework dependency, persistence, real admissions data, or connection to F-Student. Integrating a real API or date picker would be a separate step. Not published to npm or deployed.
