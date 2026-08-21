# Architecture — Cheque Printing App

## Technology Stack
- **Frontend Framework**: React 18
- **Build Tool**: Vite
- **Styling**: Vanilla CSS with CSS Variables for Design Tokens
- **Testing**: Vitest
- **Persistence**: IndexedDB (using `idb-keyval` wrapper)
- **Deployment**: Client-side only. No backend server required.

## Core Concepts

### 1. IndexedDB Persistence
All data is stored locally in the browser's IndexedDB.
- `templates`: The cheque layout templates.
- `payees`: List of saved payees for autocomplete.
- `printLog`: Append-only log of printed cheques.
- `calibration`: Per-template XYZ offset adjustments.
- `settings`: General app settings (language, comma style, last used template).

### 2. Print System (`@page`)
Printing relies on modern browser support for the CSS `@page` rule.
We define `@page { size: 190mm 88mm; margin: 0; }`.
During a print (`window.print()`), only the `PrintView` component is visible. It uses `mm` units for absolute positioning of the fields (Payee, Date, Amount Words, Amount Figures). This avoids the need for heavy PDF generation libraries and ensures accurate vector text rendering, especially for Devanagari.

### 3. Calibration
Every printer pulls paper slightly differently. The `CalibrationScreen` allows the user to apply X/Y offsets (in mm) to each field independently. These offsets are saved per template and added to the base template coordinates during rendering in both `ChequePreview` and `PrintView`.

### 4. Live Preview (`ChequePreview`)
The on-screen preview must precisely reflect the printed output. It uses the exact same coordinate logic as `PrintView`, but scaled via a `SCALE` factor to fit on standard monitors while preserving the mm-based aspect ratio and relative positioning.

## File Structure

- `/src/components/`: Modular React components grouped by feature domain.
- `/src/converters/`: Pure functions for Number-to-Words logic (English/Nepali).
- `/src/data/`: Default templates and constant datasets.
- `/src/db/`: IndexedDB wrapper abstractions.
- `/src/hooks/`: React hooks for interacting with the IndexedDB layer.
- `/src/utils/`: Formatting and date conversion helpers.

## Data Models

**Template:**
```json
{
  "id": "string",
  "bankName": "string",
  "branchName": "string",
  "pageWidthMm": "number",
  "pageHeightMm": "number",
  "fields": {
    "payee": { "lines": [{ "xMm": 0, "yMm": 0, "maxWidthMm": 0 }], "fontSizePt": 11 },
    "date": { "xMm": 0, "yMm": 0, "boxWidthMm": 0, "groups": [2, 2, 4], "groupGapMm": 1.5, "fontSizePt": 11 },
    "amountWords": { "lines": [{ "xMm": 0, "yMm": 0, "maxWidthMm": 0 }], "fontSizePt": 10.5 },
    "amountFigures": { "xMm": 0, "yMm": 0, "maxWidthMm": 0, "fontSizePt": 12 }
  }
}
```
