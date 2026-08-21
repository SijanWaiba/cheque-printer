/**
 * PrintLog — Sortable table of past print entries with CSV export.
 */

import React, { useState, useMemo } from 'react';
import './PrintLog.css';

export default function PrintLog({ log, onClearLog, onDownloadCSV }) {
  const [sortKey, setSortKey] = useState('printedAt');
  const [sortDir, setSortDir] = useState('desc');

  const sortedLog = useMemo(() => {
    return [...log].sort((a, b) => {
      const valA = a[sortKey] || '';
      const valB = b[sortKey] || '';
      const cmp = String(valA).localeCompare(String(valB));
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [log, sortKey, sortDir]);

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  };

  const sortIndicator = (key) => {
    if (sortKey !== key) return '';
    return sortDir === 'asc' ? ' ↑' : ' ↓';
  };

  const formatDate = (isoStr) => {
    if (!isoStr) return '';
    try {
      return new Date(isoStr).toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return isoStr;
    }
  };

  return (
    <div className="print-log">
      <div className="page-header">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="page-title">📋 Print Log</h2>
            <p className="page-subtitle">
              {log.length} {log.length === 1 ? 'entry' : 'entries'} recorded
            </p>
          </div>
          <div className="flex gap-sm">
            {log.length > 0 && (
              <>
                <button className="btn btn-secondary btn-sm" onClick={onDownloadCSV}>
                  📥 Export CSV
                </button>
                <button className="btn btn-ghost btn-sm" onClick={onClearLog}>
                  🗑️ Clear
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {log.length === 0 ? (
        <div className="print-log-empty glass-card">
          <div className="print-log-empty-icon">📋</div>
          <p>No cheques printed yet</p>
          <p className="text-muted" style={{ fontSize: '0.8125rem' }}>
            Print a cheque to see the log here
          </p>
        </div>
      ) : (
        <div className="log-table-container">
          <table className="log-table">
            <thead>
              <tr>
                <th
                  className={sortKey === 'printedAt' ? 'sorted' : ''}
                  onClick={() => handleSort('printedAt')}
                >
                  Printed{sortIndicator('printedAt')}
                </th>
                <th
                  className={sortKey === 'payeeName' ? 'sorted' : ''}
                  onClick={() => handleSort('payeeName')}
                >
                  Payee{sortIndicator('payeeName')}
                </th>
                <th
                  className={sortKey === 'date' ? 'sorted' : ''}
                  onClick={() => handleSort('date')}
                >
                  Cheque Date{sortIndicator('date')}
                </th>
                <th
                  className={sortKey === 'amountFigures' ? 'sorted' : ''}
                  onClick={() => handleSort('amountFigures')}
                >
                  Amount{sortIndicator('amountFigures')}
                </th>
                <th>Words</th>
                <th>Lang</th>
              </tr>
            </thead>
            <tbody>
              {sortedLog.map((entry) => (
                <tr key={entry.id}>
                  <td className="text-muted" style={{ fontSize: '0.75rem' }}>
                    {formatDate(entry.printedAt)}
                  </td>
                  <td style={{ fontWeight: 500 }}>{entry.payeeName}</td>
                  <td className="text-mono">{entry.date}</td>
                  <td className="text-accent text-mono">{entry.amountFigures}</td>
                  <td
                    style={{
                      fontSize: '0.75rem',
                      maxWidth: 240,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                    title={entry.amountWordsRendered}
                  >
                    {entry.amountWordsRendered}
                  </td>
                  <td>{entry.language === 'np' ? 'NP' : 'EN'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
