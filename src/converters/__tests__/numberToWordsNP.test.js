import { describe, it, expect } from 'vitest';
import { numberToWordsNP, amountToWordsNP } from '../numberToWordsNP.js';

describe('numberToWordsNP', () => {
  it('handles zero', () => {
    expect(numberToWordsNP(0)).toBe('शून्य');
  });

  it('handles basic numbers', () => {
    expect(numberToWordsNP(5)).toBe('पाँच');
    expect(numberToWordsNP(15)).toBe('पन्ध्र');
    expect(numberToWordsNP(45)).toBe('पैँतालीस');
    expect(numberToWordsNP(100)).toBe('एक सय');
    expect(numberToWordsNP(105)).toBe('एक सय पाँच');
  });

  it('handles thousands', () => {
    expect(numberToWordsNP(1000)).toBe('एक हजार');
    expect(numberToWordsNP(1234)).toBe('एक हजार दुई सय चौतीस');
    expect(numberToWordsNP(99999)).toBe('उनान्नब्बे हजार नौ सय उनान्नब्बे');
  });

  it('handles lakhs', () => {
    expect(numberToWordsNP(100000)).toBe('एक लाख');
    expect(numberToWordsNP(125000)).toBe('एक लाख पच्चीस हजार');
    expect(numberToWordsNP(1250450)).toBe('बाह्र लाख पचास हजार चार सय पचास');
  });

  it('handles crores', () => {
    expect(numberToWordsNP(10000000)).toBe('एक करोड');
    expect(numberToWordsNP(123456789)).toBe('बाह्र करोड चौँतीस लाख छपन्न हजार सात सय उनान्नब्बे');
  });

  it('handles decimals (paisa)', () => {
    expect(numberToWordsNP(1234.50)).toBe('एक हजार दुई सय चौतीस र पचास पैसा');
    expect(numberToWordsNP(0.25)).toBe('पच्चीस पैसा');
  });
});

describe('amountToWordsNP', () => {
  it('wraps amount properly for cheque printing', () => {
    expect(amountToWordsNP(125000)).toBe('रुपैयाँ एक लाख पच्चीस हजार मात्र');
    expect(amountToWordsNP(1234.50)).toBe('रुपैयाँ एक हजार दुई सय चौतीस र पचास पैसा मात्र');
    expect(amountToWordsNP(0.25)).toBe('रुपैयाँ पच्चीस पैसा मात्र');
  });
});
