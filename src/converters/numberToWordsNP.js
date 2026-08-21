/**
 * Number-to-Words converter — Nepali (Devanagari script)
 *
 * Uses lakh/crore place-value system, Devanagari number names.
 * Returns just the words — currency wrapper added by caller.
 *
 * Range: 0 to 999,99,99,999 (999 crore), with up to 2 decimal places (paisa).
 *
 * Examples:
 *   125000    → "एक लाख पच्चीस हजार"
 *   10000000  → "एक करोड"
 *   0         → "शून्य"
 *   1234.50   → "एक हजार दुई सय चौतीस र पचास पैसा"
 */

/* Nepali number names 0–99 */
const NP_ONES = [
  'शून्य', 'एक', 'दुई', 'तीन', 'चार', 'पाँच', 'छ', 'सात', 'आठ', 'नौ',
  'दश', 'एघार', 'बाह्र', 'तेह्र', 'चौध', 'पन्ध्र', 'सोह्र', 'सत्र', 'अठार', 'उन्नाइस',
  'बीस', 'एक्काइस', 'बाइस', 'तेइस', 'चौबीस', 'पच्चीस', 'छब्बीस', 'सत्ताइस', 'अठ्ठाइस', 'उनन्तीस',
  'तीस', 'एकतीस', 'बत्तीस', 'तेत्तीस', 'चौँतीस', 'पैँतीस', 'छत्तीस', 'सैँतीस', 'अठतीस', 'उनन्चालीस',
  'चालीस', 'एकचालीस', 'बयालीस', 'त्रिचालीस', 'चवालीस', 'पैँतालीस', 'छयालीस', 'सतचालीस', 'अठचालीस', 'उनन्चास',
  'पचास', 'एकाउन्न', 'बाउन्न', 'त्रिपन्न', 'चउन्न', 'पचपन्न', 'छपन्न', 'सन्ताउन्न', 'अन्ठाउन्न', 'उनन्साठी',
  'साठी', 'एकसट्ठी', 'बैसट्ठी', 'त्रिसट्ठी', 'चौसट्ठी', 'पैँसट्ठी', 'छैसट्ठी', 'सतसट्ठी', 'अठसट्ठी', 'उनन्सत्तरी',
  'सत्तरी', 'एकहत्तर', 'बहत्तर', 'त्रिहत्तर', 'चौहत्तर', 'पचहत्तर', 'छहत्तर', 'सतहत्तर', 'अठहत्तर', 'उनासी',
  'असी', 'एकासी', 'बयासी', 'त्रियासी', 'चौरासी', 'पचासी', 'छयासी', 'सतासी', 'अठासी', 'उनान्नब्बे',
  'नब्बे', 'एकान्नब्बे', 'बयान्नब्बे', 'त्रियान्नब्बे', 'चौरान्नब्बे', 'पन्चान्नब्बे', 'छयान्नब्बे', 'सन्तान्नब्बे', 'अन्ठान्नब्बे', 'उनान्सय',
];

/**
 * Convert a number 0–99 to Nepali words.
 */
function npTwoDigitWords(n) {
  if (n < 0 || n > 99) return '';
  return NP_ONES[n];
}

/**
 * Convert a number 0–999 to Nepali words.
 */
function npThreeDigitWords(n) {
  if (n <= 0) return '';
  if (n < 100) return npTwoDigitWords(n);
  const hundreds = Math.floor(n / 100);
  const remainder = n % 100;
  let result = NP_ONES[hundreds] + ' सय';
  if (remainder > 0) {
    result += ' ' + npTwoDigitWords(remainder);
  }
  return result;
}

/**
 * Convert whole number to Nepali words using lakh/crore system.
 */
function npWholeNumberToWords(n) {
  if (n === 0) return 'शून्य';
  if (n < 0) return 'माइनस ' + npWholeNumberToWords(-n);

  let num = Math.floor(n);
  if (num === 0) return 'शून्य';

  const parts = [];

  // First group: last 3 digits (hundreds)
  const hundreds = num % 1000;
  num = Math.floor(num / 1000);

  // Second group: next 2 digits (thousands / हजार)
  const thousands = num % 100;
  num = Math.floor(num / 100);

  // Third group: next 2 digits (lakhs / लाख)
  const lakhs = num % 100;
  num = Math.floor(num / 100);

  // Fourth group: next 2 digits (crores / करोड)
  const crores = num % 100;
  num = Math.floor(num / 100);

  // Fifth group: next 2 digits (arab / अर्ब)
  const arabs = num % 100;

  if (arabs > 0) {
    parts.push(npTwoDigitWords(arabs) + ' अर्ब');
  }
  if (crores > 0) {
    parts.push(npTwoDigitWords(crores) + ' करोड');
  }
  if (lakhs > 0) {
    parts.push(npTwoDigitWords(lakhs) + ' लाख');
  }
  if (thousands > 0) {
    parts.push(npTwoDigitWords(thousands) + ' हजार');
  }
  if (hundreds > 0) {
    parts.push(npThreeDigitWords(hundreds));
  }

  return parts.join(' ');
}

/**
 * Main converter: number → Nepali Devanagari words (lakh/crore system).
 *
 * @param {number} amount — The numeric amount
 * @returns {string} — Words only, no currency prefix/suffix
 */
export function numberToWordsNP(amount) {
  if (amount === null || amount === undefined || isNaN(amount)) return '';
  if (amount < 0) return 'माइनस ' + numberToWordsNP(-amount);

  const str = amount.toFixed(2);
  const [wholeStr, decStr] = str.split('.');
  const whole = parseInt(wholeStr, 10);
  const paisa = parseInt(decStr, 10);

  let result = npWholeNumberToWords(whole);

  if (paisa > 0) {
    if (whole > 0) {
      result += ' र ' + npTwoDigitWords(paisa) + ' पैसा';
    } else {
      result = npTwoDigitWords(paisa) + ' पैसा';
    }
  }

  return result;
}

/**
 * Wrap amount words with currency phrasing for cheque printing.
 *
 * @param {number} amount
 * @returns {string} — e.g., "रुपैयाँ एक लाख पच्चीस हजार मात्र"
 */
export function amountToWordsNP(amount) {
  if (amount === null || amount === undefined || isNaN(amount) || amount === 0) return '';
  const words = numberToWordsNP(amount);
  if (words.includes(' पैसा')) {
    return 'रुपैयाँ ' + words + ' मात्र';
  }
  return 'रुपैयाँ ' + words + ' मात्र';
}
