/**
 * PrintView — Hidden component rendered ONLY for @media print.
 *
 * Uses real mm units for absolute positioning on a 190mm × 88mm page.
 * This is the component that actually puts ink on the cheque paper.
 */

import React, { useMemo } from 'react';
import './PrintView.css';

export default function PrintView({ template, calibration, formData }) {
  if (!template || !formData) return null;

  const { fields } = template;
  const cal = calibration || template.calibrationOffsetMm;
  const { payeeName, amountWords, amountFigures, date, language } = formData;
  const isNepali = language === 'np';

  // Split payee name into 2 lines
  const payeeLines = useMemo(() => {
    if (!payeeName) return ['', ''];
    const maxChars = 40;
    if (payeeName.length <= maxChars) return [payeeName, ''];
    const breakIdx = payeeName.lastIndexOf(' ', maxChars);
    if (breakIdx > 0) {
      return [payeeName.slice(0, breakIdx), payeeName.slice(breakIdx + 1)];
    }
    return [payeeName.slice(0, maxChars), payeeName.slice(maxChars)];
  }, [payeeName]);

  // Split amount words into 2 lines
  const amountWordLines = useMemo(() => {
    if (!amountWords) return ['', ''];
    const maxChars = isNepali ? 35 : 45;
    if (amountWords.length <= maxChars) return [amountWords, ''];
    const breakIdx = amountWords.lastIndexOf(' ', maxChars);
    if (breakIdx > 0) {
      return [amountWords.slice(0, breakIdx), amountWords.slice(breakIdx + 1)];
    }
    return [amountWords.slice(0, maxChars), amountWords.slice(maxChars)];
  }, [amountWords, isNepali]);

  // Date digits
  const dateDigits = useMemo(() => {
    if (!date) return [];
    const dd = String(date.day).padStart(2, '0');
    const mm = String(date.month).padStart(2, '0');
    const yyyy = String(date.year);
    return [...dd, ...mm, ...yyyy];
  }, [date]);

  const fontFamily = isNepali
    ? "'Noto Sans Devanagari', 'Mangal', sans-serif"
    : "'Inter', sans-serif";

  return (
    <div
      className="print-view"
      style={{
        width: `${template.pageWidthMm}mm`,
        height: `${template.pageHeightMm}mm`,
        position: 'relative',
      }}
    >
      {/* Payee lines */}
      {fields.payee?.lines.map((line, i) => (
        <div
          key={`print-payee-${i}`}
          className="print-field"
          style={{
            left: `${line.xMm + (cal.payee?.x || 0)}mm`,
            top: `${line.yMm + (cal.payee?.y || 0)}mm`,
            maxWidth: `${line.maxWidthMm}mm`,
            fontSize: `${fields.payee.fontSizePt}pt`,
            fontFamily,
          }}
        >
          {payeeLines[i] || ''}
        </div>
      ))}

      {/* Date digits */}
      {fields.date &&
        dateDigits.map((digit, i) => {
          let groupOffset = 0;
          const { groups, boxWidthMm, groupGapMm } = fields.date;
          let cumulative = 0;
          for (let g = 0; g < groups.length; g++) {
            if (i < cumulative + groups[g]) break;
            cumulative += groups[g];
            groupOffset += groupGapMm;
          }

          const xMm = fields.date.xMm + (cal.date?.x || 0) + i * boxWidthMm + groupOffset;
          const yMm = fields.date.yMm + (cal.date?.y || 0);

          return (
            <div
              key={`print-date-${i}`}
              className="print-field print-date-digit"
              style={{
                left: `${xMm}mm`,
                top: `${yMm}mm`,
                width: `${boxWidthMm}mm`,
                fontSize: `${fields.date.fontSizePt}pt`,
                fontFamily: "'Inter', 'Consolas', sans-serif",
              }}
            >
              {digit}
            </div>
          );
        })}

      {/* Amount in words lines */}
      {fields.amountWords?.lines.map((line, i) => (
        <div
          key={`print-words-${i}`}
          className="print-field"
          style={{
            left: `${line.xMm + (cal.amountWords?.x || 0)}mm`,
            top: `${line.yMm + (cal.amountWords?.y || 0)}mm`,
            maxWidth: `${line.maxWidthMm}mm`,
            fontSize: `${fields.amountWords.fontSizePt}pt`,
            fontFamily,
          }}
        >
          {amountWordLines[i] || ''}
        </div>
      ))}

      {/* Amount in figures */}
      {fields.amountFigures && (
        <div
          className="print-field print-amount-figures"
          style={{
            left: `${fields.amountFigures.xMm + (cal.amountFigures?.x || 0)}mm`,
            top: `${fields.amountFigures.yMm + (cal.amountFigures?.y || 0)}mm`,
            maxWidth: `${fields.amountFigures.maxWidthMm}mm`,
            fontSize: `${fields.amountFigures.fontSizePt}pt`,
            fontFamily: "'Inter', 'Consolas', sans-serif",
          }}
        >
          {amountFigures || ''}
        </div>
      )}
    </div>
  );
}
