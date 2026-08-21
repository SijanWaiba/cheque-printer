# Cheque Printer — Nepali Banks

A client-side React SPA built with Vite for printing cheques tailored specifically for Nepali banks (such as NMB Bank Kantipath Branch). It supports Bikram Sambat (BS) date inputs, dual-language number-to-words converters (Nepali Devanagari & English Lakh/Crore system), millimeter-accurate print positioning via CSS `@page`, per-template calibration, print logging with CSV export, and multi-template management.

## 🚀 Features

- **Nepali Bank Cheque Formatting**: Supports millimeter-accurate layouts for Nepali bank cheques.
- **Bikram Sambat (BS) Date Converter**: Dedicated 3-box input (DD / MM / YYYY) with automatic BS to AD validation (supports BS 2000–2099).
- **Number to Words Engine**:
  - **English**: Uses South Asian numbering system (Thousand, Lakh, Crore, Arab).
  - **Nepali**: Native Devanagari text conversion (रुपैयाँ ... मात्र).
- **Comma Formatting**: Option to toggle between Nepali grouping (`1,25,000`) and Western grouping (`125,000`).
- **Live On-Screen Preview**: Scaled preview updating dynamically as you type.
- **Fine-Grained Calibration**: Precise X/Y nudge controls (in mm) per field to adjust for physical printer alignment variations.
- **Payee Autocomplete**: Automatically saves payees with Most-Recently-Used (MRU) sorting.
- **Print Log & Export**: Keeps a record of printed cheques in local storage with one-click CSV export.
- **Multi-Template Management**: Create, edit coordinate positions, duplicate, and delete cheque templates.
- **100% Client-Side & Privacy-First**: All data is stored in the browser using IndexedDB (`idb-keyval`). No server or backend database required.

---

## 🛠️ Technology Stack

- **Framework**: React 18 + Vite
- **Styling**: Modern Vanilla CSS with CSS Variables & Glassmorphism design tokens
- **Storage**: IndexedDB via `idb-keyval`
- **Fonts**: Self-hosted Noto Sans Devanagari (TTF)
- **Testing**: Vitest for unit tests

---

## 📂 Project Structure

```
c:\EDITS\cheque\
├── public/
│   └── fonts/             # Self-hosted Noto Sans Devanagari fonts
├── src/
│   ├── components/
│   │   ├── CalibrationScreen/  # Nudge X/Y offsets per field
│   │   ├── ChequeForm/         # Main input form + BS date picker + Payee autocomplete
│   │   ├── ChequePreview/      # On-screen scaled preview
│   │   ├── PrintLog/           # History table & CSV export
│   │   ├── PrintView/          # Print-only layout (@media print) & pre-print checklist
│   │   └── TemplateManager/    # Template listing, editor, duplicate modal
│   ├── converters/         # Pure number-to-words functions & Vitest tests
│   │   ├── numberToWordsEN.js
│   │   ├── numberToWordsNP.js
│   │   └── __tests__/
│   ├── data/               # Default templates (NMB Kantipath v1)
│   ├── db/                 # IndexedDB initialization & helper wrapper
│   ├── hooks/              # Custom React hooks (useTemplate, usePayees, usePrintLog, useSettings)
│   ├── utils/              # BS date helpers & amount formatters
│   ├── App.jsx             # Shell container & tab navigation
│   ├── App.css
│   ├── main.jsx
│   └── index.css           # Global tokens & @media print styles
├── ARCHITECTURE.md         # Technical architecture documentation
├── CODING_STANDARDS.md     # Code style & component design guidelines
├── PROGRESS.md             # Development progress checklist
└── README.md
```

---

## 🏃 Getting Started

### Local Development

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Start Dev Server**:
   ```bash
   npm run dev
   ```

3. **Run Unit Tests**:
   ```bash
   npm run test
   ```

4. **Build Production Bundle**:
   ```bash
   npm run build
   ```

---

## 🖨️ Printing Guidelines

For exact alignment on cheque leaf paper:
1. Use **Google Chrome** or **Microsoft Edge**.
2. In the browser print dialog:
   - Set **Scale** to **100%** (do NOT select "Fit to Printable Area").
   - Set **Margins** to **None**.
   - Uncheck **Headers and Footers**.
3. Use the **Calibration** screen to nudge individual field coordinates if your printer tray feeds slightly off-center.

---

## 📑 Context for Resuming Development

If you open this project later to continue development:
1. Review `ARCHITECTURE.md` for database & print layout principles.
2. Review `PROGRESS.md` to see completed milestones.
3. Key state management lives in `src/hooks/` and persists to IndexedDB.
4. The main entry point is `src/App.jsx`.
