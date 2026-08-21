# Progress Tracker

## Phase 0 — Project Scaffolding
- [x] Scaffold Vite + React project
- [x] Set up folder structure
- [x] Download and add Noto Sans Devanagari woff2 fonts (TTF fonts are now in `public/fonts/static/`)
- [x] Create `ARCHITECTURE.md`
- [x] Create `CODING_STANDARDS.md`
- [x] Create `PROGRESS.md`
- [x] Set up global CSS with @font-face, design system tokens, dark theme

## Phase 1 — Template Engine & Storage
- [x] Set up IndexedDB wrapper (idb-keyval)
- [x] Create NMB Kantipath v1 default template JSON
- [x] Build useTemplate hook with CRUD + first-run seeding
- [x] Build useSettings hook (language preference, last template)

## Phase 2 — Cheque Form + Live Preview
- [x] Build ChequeForm component (payee, date, amount, language toggle)
- [x] Build BS date input (3-box DD/MM/YYYY with validation)
- [x] Build BS↔AD date conversion utilities
- [x] Build ChequePreview component (scaled mm-accurate rendering)
- [x] Wire form inputs to live preview
- [x] App layout — sidebar nav + main content area

## Phase 3 — Number-to-Words Engines
- [x] Implement numberToWordsEN (lakh/crore system)
- [x] Implement numberToWordsNP (Devanagari)
- [x] Write unit tests for both converters
- [x] Wire converters into the form with language toggle
- [x] Amount formatting with comma style option (Nepali + English)

## Phase 4 — Print + Calibration
- [x] Build PrintView component (@page 190mm×88mm, absolute mm positioning)
- [x] CSS @media print rules
- [x] Build CalibrationScreen (nudge controls, test print, reset)
- [x] Persist calibration offsets per template
- [x] Pre-print reminder checklist

## Phase 5 — Payee List & Print Log
- [x] Build PayeeAutocomplete (MRU sorted, add-new inline)
- [x] Build PrintLog table (sortable, CSV export)
- [x] usePayees + usePrintLog hooks

## Phase 6 — Multi-Template Management
- [x] Template list view
- [x] Duplicate-and-edit template
- [x] Numeric field coordinate editor
- [x] Delete template with confirmation
