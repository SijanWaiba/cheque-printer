/**
 * PrintReminderModal — Shows a checklist before printing.
 * Reminds the user to configure printer settings for accurate output.
 */

import React from 'react';

export default function PrintReminderModal({ onConfirm, onCancel }) {
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h3 className="modal-title">🖨️ Before You Print</h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: 'var(--space-md)' }}>
          Please verify these settings in the print dialog:
        </p>
        <ul className="print-checklist">
          <li>Set <strong>Scale</strong> to <strong>100%</strong> (not "Fit to page")</li>
          <li>Set <strong>Margins</strong> to <strong>None</strong></li>
          <li>Disable <strong>Headers and Footers</strong></li>
          <li>Load <strong>cheque paper</strong> into the printer tray</li>
          <li>Use <strong>Chrome or Edge</strong> for best results</li>
        </ul>
        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onCancel}>
            Cancel
          </button>
          <button className="btn btn-print" onClick={onConfirm}>
            Continue to Print
          </button>
        </div>
      </div>
    </div>
  );
}
