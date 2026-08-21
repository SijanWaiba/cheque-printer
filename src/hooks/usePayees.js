/**
 * usePayees hook — manages payee list from IndexedDB.
 *
 * - MRU (most-recently-used) sorting
 * - Add new payee on-the-fly
 * - Update lastUsedAt on selection
 */

import { useState, useEffect, useCallback } from 'react';
import { getPayees, upsertPayee, savePayees } from '../db/index.js';

export function usePayees() {
  const [payees, setPayees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function init() {
      const stored = await getPayees();
      setPayees(sortByMRU(stored));
      setLoading(false);
    }
    init();
  }, []);

  const sortByMRU = (list) => {
    return [...list].sort((a, b) => (b.lastUsedAt || 0) - (a.lastUsedAt || 0));
  };

  const addPayee = useCallback(async (name) => {
    const trimmed = name.trim();
    if (!trimmed) return null;

    const newPayee = {
      id: 'payee-' + Date.now(),
      name: trimmed,
      lastUsedAt: Date.now(),
    };
    await upsertPayee(newPayee);
    setPayees((prev) => sortByMRU([...prev, newPayee]));
    return newPayee;
  }, []);

  const touchPayee = useCallback(async (id) => {
    setPayees((prev) => {
      const updated = prev.map((p) =>
        p.id === id ? { ...p, lastUsedAt: Date.now() } : p
      );
      // Persist async
      savePayees(updated);
      return sortByMRU(updated);
    });
  }, []);

  const deletePayee = useCallback(async (id) => {
    setPayees((prev) => {
      const filtered = prev.filter((p) => p.id !== id);
      savePayees(filtered);
      return filtered;
    });
  }, []);

  const searchPayees = useCallback(
    (query) => {
      if (!query.trim()) return payees;
      const lower = query.toLowerCase();
      return payees.filter((p) =>
        p.name.toLowerCase().includes(lower)
      );
    },
    [payees]
  );

  return { payees, loading, addPayee, touchPayee, deletePayee, searchPayees };
}
