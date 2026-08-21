/**
 * Number-to-Words converter — English, Nepali/Indian numbering system
 *
 * Uses lakh/crore place-value (NOT million/billion).
 * Returns just the words — currency wrapper added by caller.
 *
 * Range: 0 to 999,99,99,999 (999 crore), with up to 2 decimal places (paisa).
 *
 * Examples:
 *   125000    → "One Lakh Twenty Five Thousand"
 *   1250450   → "Twelve Lakh Fifty Thousand Four Hundred Fifty"
 *   10000000  → "One Crore"
 *   1234.50   → "One Thousand Two Hundred Thirty Four and Fifty Paisa"
 *   0         → "Zero"
 */

const ONES = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
  'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
  'Seventeen', 'Eighteen', 'Nineteen',
];

const TENS = [
  '', '', 'Twenty', 'Thirty', 'Forty', 'Fifty',
  'Sixty', 'Seventy', 'Eighty', 'Ninety',
];

/**
 * Convert a number 0–99 to words.
 */
function twoDigitWords(n) {
  if (n < 0 || n > 99) return '';
  if (n < 20) return ONES[n];
  const ten = Math.floor(n / 10);
  const one = n % 10;
  return TENS[ten] + (one ? ' ' + ONES[one] : '');
}

/**
 * Convert a number 0–999 to words.
 */
function threeDigitWords(n) {
  if (n <= 0) return '';
  if (n < 100) return twoDigitWords(n);
  const hundreds = Math.floor(n / 100);
  const remainder = n % 100;
  return ONES[hundreds] + ' Hundred' + (remainder ? ' ' + twoDigitWords(remainder) : '');
}

/**
 * Convert whole part to words using lakh/crore system.
 * Place values (right to left): ones (3 digits), thousands (2 digits),
 * lakhs (2 digits), crores (2 digits), then repeat.
 *
 * The Indian system groups as: CC,LL,TT,HHH
 * e.g., 12,34,56,789 = 12 crore 34 lakh 56 thousand 789
 */
function wholeNumberToWords(n) {
  if (n === 0) return 'Zero';
  if (n < 0) return 'Minus ' + wholeNumberToWords(-n);

  let num = Math.floor(n);
  if (num === 0) return 'Zero';

  const parts = [];

  // Extract groups from right to left
  // First group: last 3 digits (hundreds)
  const hundreds = num % 1000;
  num = Math.floor(num / 1000);

  // Second group: next 2 digits (thousands)
  const thousands = num % 100;
  num = Math.floor(num / 100);

  // Third group: next 2 digits (lakhs)
  const lakhs = num % 100;
  num = Math.floor(num / 100);

  // Fourth group: next 2 digits (crores)
  const crores = num % 100;
  num = Math.floor(num / 100);

  // Fifth group: next 2 digits (arab — 100 crore)
  const arabs = num % 100;

  if (arabs > 0) {
    parts.push(twoDigitWords(arabs) + ' Arab');
  }
  if (crores > 0) {
    parts.push(twoDigitWords(crores) + ' Crore');
  }
  if (lakhs > 0) {
    parts.push(twoDigitWords(lakhs) + ' Lakh');
  }
  if (thousands > 0) {
    parts.push(twoDigitWords(thousands) + ' Thousand');
  }
  if (hundreds > 0) {
    parts.push(threeDigitWords(hundreds));
  }

  return parts.join(' ');
}

/**
 * Main converter: number → English words (lakh/crore system).
 *
 * @param {number} amount — The numeric amount (e.g., 125000 or 1234.50)
 * @returns {string} — Words only, no currency prefix/suffix
 */
export function numberToWordsEN(amount) {
  if (amount === null || amount === undefined || isNaN(amount)) return '';
  if (amount < 0) return 'Minus ' + numberToWordsEN(-amount);

  // Split into whole and decimal parts
  // Use string manipulation to avoid floating point issues
  const str = amount.toFixed(2);
  const [wholeStr, decStr] = str.split('.');
  const whole = parseInt(wholeStr, 10);
  const paisa = parseInt(decStr, 10);

  let result = wholeNumberToWords(whole);

  if (paisa > 0) {
    if (whole > 0) {
      result += ' and ' + twoDigitWords(paisa) + ' Paisa';
    } else {
      result = twoDigitWords(paisa) + ' Paisa';
    }
  }

  return result;
}

/**
 * Wrap amount words with currency phrasing for cheque printing.
 *
 * @param {number} amount
 * @returns {string} — e.g., "Rupees One Lakh Twenty Five Thousand Only"
 */
export function amountToWordsEN(amount) {
  if (amount === null || amount === undefined || isNaN(amount) || amount === 0) return '';
  const words = numberToWordsEN(amount);
  // Check if there are paisa
  if (words.includes(' Paisa')) {
    return 'Rupees ' + words.replace(' and ', ' and ').replace(' Paisa', ' Paisa Only');
  }
  return 'Rupees ' + words + ' Only';
}
