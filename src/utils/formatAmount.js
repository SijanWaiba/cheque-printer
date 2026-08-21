/**
 * Amount formatting utilities.
 *
 * Supports two comma styles:
 *   - 'nepali'  → Indian/Nepali grouping: 1,23,45,678
 *   - 'english' → Western grouping: 123,456,789
 */

/**
 * Format a number with Nepali/Indian comma grouping.
 * Pattern: X,XX,XX,XXX (first group of 3 from right, then groups of 2)
 *
 * @param {number|string} num
 * @returns {string}
 */
export function formatNepaliComma(num) {
  const str = String(num);
  const [intPart, decPart] = str.split('.');

  // Handle negative numbers
  const isNegative = intPart.startsWith('-');
  const digits = isNegative ? intPart.slice(1) : intPart;

  if (digits.length <= 3) {
    const formatted = (isNegative ? '-' : '') + digits;
    return decPart !== undefined ? formatted + '.' + decPart : formatted;
  }

  // Last 3 digits
  const lastThree = digits.slice(-3);
  const remaining = digits.slice(0, -3);

  // Group remaining in pairs from right
  let grouped = '';
  for (let i = remaining.length; i > 0; i -= 2) {
    const start = Math.max(0, i - 2);
    const chunk = remaining.slice(start, i);
    grouped = grouped ? chunk + ',' + grouped : chunk;
  }

  const formatted = (isNegative ? '-' : '') + grouped + ',' + lastThree;
  return decPart !== undefined ? formatted + '.' + decPart : formatted;
}

/**
 * Format a number with English/Western comma grouping.
 * Pattern: X,XXX,XXX,XXX (groups of 3 from right)
 *
 * @param {number|string} num
 * @returns {string}
 */
export function formatEnglishComma(num) {
  const str = String(num);
  const [intPart, decPart] = str.split('.');

  const isNegative = intPart.startsWith('-');
  const digits = isNegative ? intPart.slice(1) : intPart;

  let grouped = '';
  for (let i = digits.length; i > 0; i -= 3) {
    const start = Math.max(0, i - 3);
    const chunk = digits.slice(start, i);
    grouped = grouped ? chunk + ',' + grouped : chunk;
  }

  const formatted = (isNegative ? '-' : '') + grouped;
  return decPart !== undefined ? formatted + '.' + decPart : formatted;
}

/**
 * Format amount for the cheque amount-figures field.
 *
 * @param {number} amount — The numeric amount
 * @param {string} language — 'en' or 'np'
 * @param {string} commaStyle — 'nepali' or 'english'
 * @returns {string} — e.g., "Rs. 1,04,000/-" or "रु 1,04,000/-"
 */
export function formatAmountFigures(amount, language = 'en', commaStyle = 'nepali') {
  if (amount === null || amount === undefined || isNaN(amount) || amount === 0) return '';

  const prefix = language === 'np' ? 'रु' : 'Rs.';
  const formatter = commaStyle === 'nepali' ? formatNepaliComma : formatEnglishComma;

  // Check if there are paisa (decimal part)
  const hasDecimal = amount % 1 !== 0;
  const formatted = hasDecimal
    ? formatter(amount.toFixed(2))
    : formatter(Math.floor(amount));

  return `${prefix} ${formatted}/-`;
}
