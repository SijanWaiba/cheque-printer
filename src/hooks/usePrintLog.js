/**
 * usePrintLog hook — manages print log entries in IndexedDB.
 *
 * - Append-only log
 * - Sortable retrieval
 * - CSV export
 */

import { useState, useEffect, useCallback } from 'react';
import { getPrintLog, addPrintLogEntry, clearPrintLog } from '../db/index.js';

export function usePrintLog() {
  const [log, setLog] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function init() {
      const stored = await getPrintLog();
      setLog(stored.reverse()); // Most recent first
      setLoading(false);
    }
    init();
  }, []);

  const addEntry = useCallback(async (entry) => {
    const logEntry = {
      id: 'log-' + Date.now(),
      ...entry,
      printedAt: new Date().toISOString(),
    };
    await addPrintLogEntry(logEntry);
    setLog((prev) => [logEntry, ...prev]);
    return logEntry;
  }, []);

  const clearLog = useCallback(async () => {
    await clearPrintLog();
    setLog([]);
  }, []);

  const exportCSV = useCallback(() => {
    if (log.length === 0) return '';

    const headers = [
      'Date Printed',
      'Payee',
      'Cheque Date (BS)',
      'Amount',
      'Amount in Words',
      'Language',
      'Template',
    ];

    const rows = log.map((entry) => [
      entry.printedAt || '',
      entry.payeeName || '',
      entry.date || '',
      entry.amountFigures || '',
      entry.amountWordsRendered || '',
      entry.language || '',
      entry.templateId || '',
    ]);

    const csvContent =
      headers.join(',') +
      '\n' +
      rows
        .map((row) =>
          row
            .map((cell) => {
              // Escape cells containing commas, quotes, or newlines
              const str = String(cell);
              if (str.includes(',') || str.includes('"') || str.includes('\n')) {
                return '"' + str.replace(/"/g, '""') + '"';
              }
              return str;
            })
            .join(',')
        )
        .join('\n');

    return csvContent;
  }, [log]);

  const downloadCSV = useCallback(() => {
    const csv = exportCSV();
    if (!csv) return;

    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cheque-print-log-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }, [exportCSV]);

  return { log, loading, addEntry, clearLog, downloadCSV };
}
