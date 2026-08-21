import { describe, it, expect } from 'vitest';
import { numberToWordsEN, amountToWordsEN } from '../numberToWordsEN.js';

describe('numberToWordsEN', () => {
  it('handles zero', () => {
    expect(numberToWordsEN(0)).toBe('Zero');
  });

  it('handles basic numbers', () => {
    expect(numberToWordsEN(5)).toBe('Five');
    expect(numberToWordsEN(15)).toBe('Fifteen');
    expect(numberToWordsEN(45)).toBe('Forty Five');
    expect(numberToWordsEN(100)).toBe('One Hundred');
    expect(numberToWordsEN(105)).toBe('One Hundred Five');
  });

  it('handles thousands (up to 99,999)', () => {
    expect(numberToWordsEN(1000)).toBe('One Thousand');
    expect(numberToWordsEN(1234)).toBe('One Thousand Two Hundred Thirty Four');
    expect(numberToWordsEN(99999)).toBe('Ninety Nine Thousand Nine Hundred Ninety Nine');
  });

  it('handles lakhs (1,00,000 to 99,99,999)', () => {
    expect(numberToWordsEN(100000)).toBe('One Lakh');
    expect(numberToWordsEN(125000)).toBe('One Lakh Twenty Five Thousand');
    expect(numberToWordsEN(1250450)).toBe('Twelve Lakh Fifty Thousand Four Hundred Fifty');
  });

  it('handles crores (1,00,00,000 and above)', () => {
    expect(numberToWordsEN(10000000)).toBe('One Crore');
    expect(numberToWordsEN(123456789)).toBe('Twelve Crore Thirty Four Lakh Fifty Six Thousand Seven Hundred Eighty Nine');
  });
  
  it('handles arabs (1,00,00,00,000 and above)', () => {
    expect(numberToWordsEN(1000000000)).toBe('Ten Arab');
  });

  it('handles decimals (paisa)', () => {
    expect(numberToWordsEN(1234.50)).toBe('One Thousand Two Hundred Thirty Four and Fifty Paisa');
    expect(numberToWordsEN(0.25)).toBe('Twenty Five Paisa');
    expect(numberToWordsEN(100.05)).toBe('One Hundred and Five Paisa');
  });
});

describe('amountToWordsEN', () => {
  it('wraps amount properly for cheque printing', () => {
    expect(amountToWordsEN(125000)).toBe('Rupees One Lakh Twenty Five Thousand Only');
    expect(amountToWordsEN(1234.50)).toBe('Rupees One Thousand Two Hundred Thirty Four and Fifty Paisa Only');
    expect(amountToWordsEN(0.25)).toBe('Rupees Twenty Five Paisa Only');
  });
});
