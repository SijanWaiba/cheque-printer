/**
 * Default template: NMB Bank Limited, Kantipath Branch
 *
 * Coordinates are estimated from a phone photo — use the calibration
 * screen with a real blank cheque to fine-tune before live printing.
 *
 * Cheque dimensions: 190mm × 88mm
 */
const NMB_KANTIPATH_V1 = {
  id: 'nmb-kantipath-v1',
  bankName: 'NMB Bank Limited',
  branchName: 'Kantipath Branch',
  pageWidthMm: 190,
  pageHeightMm: 88,
  fields: {
    payee: {
      lines: [
        { xMm: 38, yMm: 20, maxWidthMm: 145 },
        { xMm: 14, yMm: 24.5, maxWidthMm: 145 },
      ],
      fontSizePt: 11,
    },
    date: {
      xMm: 134,
      yMm: 7,
      boxWidthMm: 6,
      groups: [2, 2, 4],        // DD, MM, YYYY
      groupGapMm: 1.5,
      fontSizePt: 11,
    },
    amountWords: {
      lines: [
        { xMm: 38, yMm: 29, maxWidthMm: 145 },
        { xMm: 38, yMm: 33, maxWidthMm: 80 },
      ],
      fontSizePt: 10.5,
    },
    amountFigures: {
      xMm: 139,
      yMm: 31.5,
      maxWidthMm: 40,
      fontSizePt: 12,
      includeCurrencyPrefix: true,
    },
  },
  calibrationOffsetMm: {
    payee: { x: 0, y: 0 },
    date: { x: 0, y: 0 },
    amountWords: { x: 0, y: 0 },
    amountFigures: { x: 0, y: 0 },
  },
};

export default NMB_KANTIPATH_V1;

export const DEFAULT_TEMPLATES = [NMB_KANTIPATH_V1];
