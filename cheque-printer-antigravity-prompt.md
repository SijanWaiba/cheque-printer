# Cheque Printing App — Build Prompt for Antigravity

> Paste this whole document into Antigravity as the starting prompt. If possible, also attach the reference cheque photo (NMB Bank Limited, Kantipath Branch) so Antigravity has its own visual grounding.

## Project Summary
Build a browser-based web app that fills four fields onto pre-printed bank cheque paper — payee name, date, amount in words, amount in figures — and prints with millimeter-accurate alignment onto the physical cheque leaf. The app must support multiple bank cheque templates (shipping with one NMB Bank Limited template to start), remember frequently-used payees, keep a simple print log, and include an on-screen calibration tool, since exact alignment always needs a bit of tuning per printer.

## Working Agreement (persistent memory across sessions)
At project start, create and continuously maintain three files at the repo root:
- **`ARCHITECTURE.md`** — tech stack, folder structure, data models, the template schema, and how printing/calibration works. Update whenever a structural decision is made.
- **`CODING_STANDARDS.md`** — naming conventions, component patterns, state management approach, formatting rules chosen for this project.
- **`PROGRESS.md`** — the phase checklist below, updated after each work session so a new session can resume without re-reading the entire chat history.

Read all three at the start of every session before writing code.

## Tech Stack
- **React + Vite**, plain CSS. Keep dependencies minimal — this is a small, focused tool, not a platform.
- **No backend.** All data (templates, payee list, print log, calibration offsets) persisted client-side via IndexedDB (a light wrapper like `idb-keyval` is fine).
- **Printing:** not via jsPDF/pdf-lib. Use a dedicated print-layout view with CSS `@page { size: 190mm 88mm; margin: 0; }` and `@media print`, with fields absolutely positioned in mm (converted from the template JSON below), triggered by `window.print()`. This lets the user print directly or choose "Save as PDF" from the OS print dialog — no PDF library required, and it sidesteps text-shaping bugs (see next point). Test primarily in a Chromium-based browser (Chrome/Edge) — most reliable custom page-size + scale-100% print support.
- **Devanagari text is a real risk to get right.** Self-host a proper Devanagari webfont (e.g., Noto Sans Devanagari `.woff2`) via `@font-face` for both screen and print — don't rely on a system font being present. Verify conjuncts/matras actually render (e.g., क्ष, ज्ञ, स्था) rather than showing as separate broken glyphs; this is the most common failure mode for auto-generated Devanagari layout.
- Desktop-focused. No need for a mobile-responsive layout.

## Data Model

### Template (one JSON object per supported cheque design)
```json
{
  "id": "nmb-kantipath-v1",
  "bankName": "NMB Bank Limited",
  "branchName": "Kantipath Branch",
  "pageWidthMm": 190,
  "pageHeightMm": 88,
  "fields": {
    "payee": {
      "lines": [
        { "xMm": 38, "yMm": 20, "maxWidthMm": 145 },
        { "xMm": 14, "yMm": 24.5, "maxWidthMm": 145 }
      ],
      "fontSizePt": 11
    },
    "date": {
      "xMm": 134, "yMm": 7,
      "boxWidthMm": 6,
      "groups": [2, 2, 4],
      "groupGapMm": 1.5,
      "fontSizePt": 11
    },
    "amountWords": {
      "lines": [
        { "xMm": 38, "yMm": 29, "maxWidthMm": 145 },
        { "xMm": 38, "yMm": 33, "maxWidthMm": 80 }
      ],
      "fontSizePt": 10.5
    },
    "amountFigures": {
      "xMm": 139, "yMm": 31.5, "maxWidthMm": 40,
      "fontSizePt": 12,
      "includeCurrencyPrefix": true
    }
  },
  "calibrationOffsetMm": {
    "payee": { "x": 0, "y": 0 },
    "date": { "x": 0, "y": 0 },
    "amountWords": { "x": 0, "y": 0 },
    "amountFigures": { "x": 0, "y": 0 }
  }
}
```
The coordinates above are **estimated from a photo of the cheque, not a ruler measurement** — ship this as the starting template, but the whole point of the Phase 4 calibration screen is nudging these until a real test print lines up. Keep `calibrationOffsetMm` separate from the base field coordinates so "reset to defaults" is trivial. Payee and amount-words each have a 2-line layout because both fields wrap onto a second printed line on this cheque; note line 2 of `amountWords` has a shorter `maxWidthMm` because a pre-printed Nepali phrase sits on the right side of that line on the physical cheque.

### Payee
`{ id, name, lastUsedAt }` — simple list, most-recently-used sorted first in the autocomplete.

### PrintLogEntry
`{ id, templateId, payeeName, date, amountFigures, amountWordsRendered, language, printedAt }` — append-only, viewable/sortable table, CSV export as a bonus if time allows.

## Number-to-Words Requirements
Two independent, pure, unit-testable functions returning **just the words** (currency wrapper like "Rupees ... Only" / "... मात्र" is added by the caller, not baked into the function). Both must handle 0 up to at least 999,99,99,999 (999 crore) and 2 decimal places (paisa).

**English — Nepali/Indian numbering (lakh/crore), not US thousand/million:**
- `125000` → "One Lakh Twenty Five Thousand"
- `1250450` → "Twelve Lakh Fifty Thousand Four Hundred Fifty"
- `10000000` → "One Crore"
- `1234.50` → "One Thousand Two Hundred Thirty Four Rupees and Fifty Paisa"

**Nepali (Devanagari script)** — same place-value logic, Devanagari number names:
- `125000` → "एक लाख पच्चीस हजार"
- `10000000` → "एक करोड"

Add a language toggle on the form (remember the user's last choice as default, but override-able per cheque) that controls which converter feeds the `amountWords` field, and which currency mark (`Rs.` vs `रु`) is used in `amountFigures`. **Flag for human review:** have a fluent Nepali reader (the user) spot-check the Devanagari output once built — getting conjuncts and standard cheque phrasing exactly right matters for a financial document and is worth a manual pass, not just unit tests.

## Phased Build Plan

**Phase 0 — Setup.** Scaffold the Vite+React project. Create `ARCHITECTURE.md`, `CODING_STANDARDS.md`, `PROGRESS.md` with this plan broken into checkboxes.

**Phase 1 — Template engine & storage.** Implement the schema above, the IndexedDB storage layer, and ship `nmb-kantipath-v1` as the built-in default template.

**Phase 2 — Cheque form + live preview.** Template picker, payee name input, date picker (defaults to today), amount input (numeric, 2 decimals). Add a live on-screen preview rendering all four fields at their template-defined mm positions, scaled to fit the screen — it must use the *exact same* positioning logic as the print view, so what's on screen is what prints.

**Phase 3 — Number-to-words engines.** Implement and unit-test both converters against the cases above plus a handful more you generate, before wiring them into the form.

**Phase 4 — Print + calibration.** Implement the `@page`-sized print view and `window.print()` flow. Build a calibration screen: outlined boxes for each field at its current position, +/- mm nudge controls, a "Print Test Cheque" button using sample text so the user can hold the output against a real blank cheque, and persistence of offsets per template. Add a short on-screen reminder before printing to set the OS print dialog to 100% scale / no margins / no headers-footers, since browsers default to values that will throw off alignment.

**Phase 5 — Payee list & print log.** Turn the payee field into an autocomplete backed by the saved Payee list (add-new-on-the-fly). Log every completed print; add a simple sortable table view with CSV export.

**Phase 6 — Multi-template management.** Template picker becomes a management screen: list templates, duplicate-and-edit an existing one as the starting point for a new bank (rather than a from-scratch designer), edit field coordinates numerically, delete unused templates. A visual drag-and-drop template designer is a fine stretch goal but not required for v1.

## Explicit Non-Goals
- Never render anything in the signature area — that stays blank for a wet signature, always.
- Don't persist full account numbers — a friendly template label (e.g., "NMB Bank — Kantipath") is enough; no need to store the account number itself.
- No cloud sync, multi-user accounts, or login for this version — single-machine, client-side only.

## Note for Whoever Runs This Prompt
The default template's coordinates are a best estimate from a phone photo taken at an angle — budget a few minutes in the calibration screen with a real blank cheque before trusting the first live print.
