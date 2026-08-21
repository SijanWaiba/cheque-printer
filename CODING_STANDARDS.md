# Coding Standards — Cheque Printing App

## Framework & Tooling
- **React**: Use functional components and React Hooks exclusively. No class components.
- **Vite**: Use Vite for fast development and building.

## State Management
- **Local Component State**: Use `useState` and `useReducer` for UI state.
- **Global / Persistent State**: Abstract IndexedDB calls behind custom hooks (`useTemplate`, `usePayees`, `usePrintLog`, `useSettings`).
- Do not use Redux or Zustand; the app's state needs are easily met by React Context/Hooks and IndexedDB.

## CSS & Styling
- **Vanilla CSS**: Use standard CSS files imported directly into components.
- **Design Tokens**: All colors, spacing, typography, and shadows must use CSS variables defined in `:root` inside `index.css`.
- **Naming**: Use hyphenated class names (e.g., `cheque-form`, `btn-primary`). No CSS Modules needed for this small-scale app.

## File Organization
- Component folders contain both the `.jsx` and `.css` file (e.g., `ChequeForm.jsx` and `ChequeForm.css`).
- Pure utilities (dates, formatting) go in `src/utils/`.
- Domain logic (number-to-words) goes in `src/converters/` and must be fully unit-testable.

## Number to Words Logic
- Converters must be pure functions.
- Converters must return *only* the translated words.
- Currency wrappers (e.g., "Rupees ... Only") must be applied in a separate decorator function to keep the core conversion logic clean.

## Testing
- **Vitest**: Use Vitest for unit tests, focusing on pure functions (converters, date utils).
- Name test files alongside the source file inside a `__tests__` directory (e.g., `src/converters/__tests__/numberToWordsEN.test.js`).
