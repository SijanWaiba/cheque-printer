/**
 * useSettings hook — persists user preferences in IndexedDB.
 *
 * Settings:
 *   - language: 'en' | 'np'
 *   - lastTemplateId: string
 *   - commaStyle: 'nepali' | 'english'
 */

import { useState, useEffect, useCallback } from 'react';
import { getSettings, updateSettings as dbUpdateSettings } from '../db/index.js';

const DEFAULT = {
  language: 'en',
  lastTemplateId: 'nmb-kantipath-v1',
  commaStyle: 'nepali',
};

export function useSettings() {
  const [settings, setSettings] = useState(DEFAULT);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function init() {
      const stored = await getSettings();
      setSettings(stored);
      setLoading(false);
    }
    init();
  }, []);

  const updateSettings = useCallback(async (partial) => {
    setSettings((prev) => {
      const updated = { ...prev, ...partial };
      dbUpdateSettings(updated); // Fire-and-forget
      return updated;
    });
  }, []);

  return { settings, loading, updateSettings };
}
