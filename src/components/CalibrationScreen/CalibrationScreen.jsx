/**
 * CalibrationScreen — Nudge field positions for precise print alignment.
 *
 * Shows +/- controls for X and Y offsets per field, a test print button,
 * and a reset-to-defaults button.
 */

import React from 'react';
import './CalibrationScreen.css';

const FIELD_LABELS = {
  payee: { label: 'Payee Name', icon: '👤' },
  date: { label: 'Date', icon: '📅' },
  amountWords: { label: 'Amount in Words', icon: '✏️' },
  amountFigures: { label: 'Amount in Figures', icon: '💰' },
};

const STEP = 0.5; // mm per nudge click

export default function CalibrationScreen({
  template,
  calibration,
  onUpdateCalibration,
  onResetCalibration,
  onTestPrint,
}) {
  if (!template) return null;

  const cal = calibration || template.calibrationOffsetMm;

  return (
    <div className="calibration-screen">
      <div className="page-header">
        <h2 className="page-title">⚙️ Calibration</h2>
        <p className="page-subtitle">
          Nudge field positions to align with your physical cheque paper.
          Use "Print Test" to verify alignment with a blank cheque.
        </p>
      </div>

      <div className="calibration-info glass-card">
        <div className="calibration-template-label">
          Template: <strong>{template.bankName}</strong> — {template.branchName}
        </div>
        <div className="calibration-dimensions">
          Page: {template.pageWidthMm}mm × {template.pageHeightMm}mm
        </div>
      </div>

      <div className="calibration-grid">
        {Object.entries(FIELD_LABELS).map(([fieldKey, { label, icon }]) => (
          <div key={fieldKey} className="calibration-field-card">
            <div className="calibration-field-title">
              <span>{icon}</span> {label}
            </div>

            {/* X axis */}
            <div className="nudge-controls">
              <span className="nudge-label">X</span>
              <button
                className="nudge-btn"
                onClick={() => onUpdateCalibration(fieldKey, 'x', -STEP)}
                title={`Move left ${STEP}mm`}
              >
                ←
              </button>
              <span className="nudge-value">
                {(cal[fieldKey]?.x || 0).toFixed(1)} mm
              </span>
              <button
                className="nudge-btn"
                onClick={() => onUpdateCalibration(fieldKey, 'x', STEP)}
                title={`Move right ${STEP}mm`}
              >
                →
              </button>
            </div>

            {/* Y axis */}
            <div className="nudge-controls">
              <span className="nudge-label">Y</span>
              <button
                className="nudge-btn"
                onClick={() => onUpdateCalibration(fieldKey, 'y', -STEP)}
                title={`Move up ${STEP}mm`}
              >
                ↑
              </button>
              <span className="nudge-value">
                {(cal[fieldKey]?.y || 0).toFixed(1)} mm
              </span>
              <button
                className="nudge-btn"
                onClick={() => onUpdateCalibration(fieldKey, 'y', STEP)}
                title={`Move down ${STEP}mm`}
              >
                ↓
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="calibration-actions">
        <button className="btn btn-print" onClick={onTestPrint}>
          🖨️ Print Test Cheque
        </button>
        <button className="btn btn-secondary" onClick={onResetCalibration}>
          ↺ Reset to Defaults
        </button>
      </div>

      <div className="calibration-tips glass-card">
        <h3>💡 Tips</h3>
        <ul>
          <li>Each click nudges the field by <strong>0.5mm</strong></li>
          <li><strong>X</strong> moves horizontally (left/right)</li>
          <li><strong>Y</strong> moves vertically (up/down)</li>
          <li>Print a test page, hold it over a blank cheque against a light source</li>
          <li>Adjust until all fields align with the printed boxes on the cheque</li>
          <li>Calibration offsets are saved per template</li>
        </ul>
      </div>
    </div>
  );
}
