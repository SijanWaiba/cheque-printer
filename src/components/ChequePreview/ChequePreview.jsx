/**
 * ChequePreview — Scaled on-screen preview of cheque fields.
 *
 * Uses the EXACT same positioning logic as PrintView, but scaled
 * from mm to screen pixels. What you see here is what prints.
 */

import React, { useMemo } from 'react';
import './ChequePreview.css';

// Scale factor: how many screen pixels per mm
const SCALE = 3.2;

export default function ChequePreview({ template, calibration, formData }) {
  if (!template) return null;

  const { pageWidthMm, pageHeightMm, fields } = template;
  const cal = calibration || template.calibrationOffsetMm;

  const widthPx = pageWidthMm * SCALE;
  const heightPx = pageHeightMm * SCALE;

  const { payeeName, amountWords, amountFigures, date, language } = formData || {};
  const isNepali = language === 'np';

  // Split payee name into 2 lines if needed
  const payeeLines = useMemo(() => {
    if (!payeeName) return ['', ''];
    const maxCharsLine1 = 40;
    if (payeeName.length <= maxCharsLine1) return [payeeName, ''];
    // Find a word break near maxCharsLine1
    const breakIdx = payeeName.lastIndexOf(' ', maxCharsLine1);
    if (breakIdx > 0) {
      return [payeeName.slice(0, breakIdx), payeeName.slice(breakIdx + 1)];
    }
    return [payeeName.slice(0, maxCharsLine1), payeeName.slice(maxCharsLine1)];
  }, [payeeName]);

  // Split amount words into 2 lines if needed
  const amountWordLines = useMemo(() => {
    if (!amountWords) return ['', ''];
    const maxCharsLine1 = isNepali ? 35 : 45;
    if (amountWords.length <= maxCharsLine1) return [amountWords, ''];
    const breakIdx = amountWords.lastIndexOf(' ', maxCharsLine1);
    if (breakIdx > 0) {
      return [amountWords.slice(0, breakIdx), amountWords.slice(breakIdx + 1)];
    }
    return [amountWords.slice(0, maxCharsLine1), amountWords.slice(maxCharsLine1)];
  }, [amountWords, isNepali]);

  // Date digits for individual box rendering
  const dateDigits = useMemo(() => {
    if (!date) return [];
    const dd = String(date.day).padStart(2, '0');
    const mm = String(date.month).padStart(2, '0');
    const yyyy = String(date.year);
    return [...dd, ...mm, ...yyyy]; // 8 characters total
  }, [date]);

  const fontClass = isNepali ? 'cheque-field nepali' : 'cheque-field';

  return (
    <div className="cheque-preview-container">
      <div className="cheque-preview-wrapper" style={{ width: widthPx, height: heightPx }}>
        <div className="cheque-preview-inner" style={{ width: widthPx, height: heightPx }}>
          {/* Background guides */}
          <div className="cheque-preview-bg">
            <div className="cheque-bank-label">
              {template.bankName}
              <span className="cheque-branch-label">{template.branchName}</span>
            </div>
          </div>

          {/* Payee lines */}
          {fields.payee?.lines.map((line, i) => (
            <div
              key={`payee-${i}`}
              className={fontClass}
              style={{
                left: (line.xMm + (cal.payee?.x || 0)) * SCALE,
                top: (line.yMm + (cal.payee?.y || 0)) * SCALE,
                maxWidth: line.maxWidthMm * SCALE,
                fontSize: fields.payee.fontSizePt * SCALE * 0.35,
              }}
            >
              {payeeLines[i] || ''}
            </div>
          ))}

          {/* Date boxes */}
          {fields.date && dateDigits.length === 8 && (
            <div className="cheque-date-boxes">
              {dateDigits.map((digit, i) => {
                // Calculate position for each digit box
                // groups: [2, 2, 4] with groupGapMm between groups
                let groupOffset = 0;
                let digitInGroup = i;
                const { groups, boxWidthMm, groupGapMm } = fields.date;
                let cumulative = 0;
                for (let g = 0; g < groups.length; g++) {
                  if (i < cumulative + groups[g]) {
                    digitInGroup = i - cumulative;
                    break;
                  }
                  cumulative += groups[g];
                  groupOffset += groupGapMm;
                }

                const xMm = fields.date.xMm + (cal.date?.x || 0) + (i * boxWidthMm) + groupOffset;
                const yMm = fields.date.yMm + (cal.date?.y || 0);

                return (
                  <div
                    key={`date-${i}`}
                    className="cheque-date-digit"
                    style={{
                      left: xMm * SCALE,
                      top: yMm * SCALE,
                      width: boxWidthMm * SCALE,
                      height: boxWidthMm * SCALE * 1.2,
                      fontSize: fields.date.fontSizePt * SCALE * 0.35,
                      lineHeight: `${boxWidthMm * SCALE * 1.2}px`,
                    }}
                  >
                    {digit}
                  </div>
                );
              })}
            </div>
          )}

          {/* Amount in words lines */}
          {fields.amountWords?.lines.map((line, i) => (
            <div
              key={`words-${i}`}
              className={fontClass}
              style={{
                left: (line.xMm + (cal.amountWords?.x || 0)) * SCALE,
                top: (line.yMm + (cal.amountWords?.y || 0)) * SCALE,
                maxWidth: line.maxWidthMm * SCALE,
                fontSize: fields.amountWords.fontSizePt * SCALE * 0.35,
              }}
            >
              {amountWordLines[i] || ''}
            </div>
          ))}

          {/* Amount in figures */}
          {fields.amountFigures && (
            <div
              className={`${fontClass} cheque-amount-figures`}
              style={{
                left: (fields.amountFigures.xMm + (cal.amountFigures?.x || 0)) * SCALE,
                top: (fields.amountFigures.yMm + (cal.amountFigures?.y || 0)) * SCALE,
                maxWidth: fields.amountFigures.maxWidthMm * SCALE,
                fontSize: fields.amountFigures.fontSizePt * SCALE * 0.35,
              }}
            >
              {amountFigures || ''}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
