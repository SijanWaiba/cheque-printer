/**
 * useTemplate hook — manages cheque templates from IndexedDB.
 *
 * - Loads templates on mount, seeds default if none exist
 * - Provides CRUD operations
 * - Manages calibration offsets separately
 */

import { useState, useEffect, useCallback } from 'react';
import {
  getTemplates,
  upsertTemplate,
  deleteTemplate as dbDeleteTemplate,
  getCalibration,
  saveCalibration,
} from '../db/index.js';
import { DEFAULT_TEMPLATES } from '../data/templates/nmb-kantipath-v1.js';

export function useTemplate(activeTemplateId) {
  const [templates, setTemplates] = useState([]);
  const [activeTemplate, setActiveTemplate] = useState(null);
  const [calibration, setCalibration] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load templates on mount
  useEffect(() => {
    async function init() {
      let stored = await getTemplates();

      // Seed defaults if empty
      if (stored.length === 0) {
        for (const t of DEFAULT_TEMPLATES) {
          await upsertTemplate(t);
        }
        stored = DEFAULT_TEMPLATES;
      }

      setTemplates(stored);
      setLoading(false);
    }
    init();
  }, []);

  // Update active template when ID or templates change
  useEffect(() => {
    if (templates.length === 0) return;
    const found = templates.find((t) => t.id === activeTemplateId);
    setActiveTemplate(found || templates[0]);
  }, [activeTemplateId, templates]);

  // Load calibration for active template
  useEffect(() => {
    if (!activeTemplate) return;
    async function loadCal() {
      const cal = await getCalibration(activeTemplate.id);
      setCalibration(cal || activeTemplate.calibrationOffsetMm);
    }
    loadCal();
  }, [activeTemplate]);

  const updateCalibration = useCallback(
    async (field, axis, delta) => {
      if (!activeTemplate) return;
      const newCal = { ...calibration };
      if (!newCal[field]) newCal[field] = { x: 0, y: 0 };
      newCal[field] = {
        ...newCal[field],
        [axis]: parseFloat(((newCal[field][axis] || 0) + delta).toFixed(1)),
      };
      setCalibration(newCal);
      await saveCalibration(activeTemplate.id, newCal);
    },
    [activeTemplate, calibration]
  );

  const resetCalibration = useCallback(async () => {
    if (!activeTemplate) return;
    const defaultCal = activeTemplate.calibrationOffsetMm;
    setCalibration(defaultCal);
    await saveCalibration(activeTemplate.id, defaultCal);
  }, [activeTemplate]);

  const saveTemplate = useCallback(async (template) => {
    await upsertTemplate(template);
    setTemplates((prev) => {
      const idx = prev.findIndex((t) => t.id === template.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = template;
        return next;
      }
      return [...prev, template];
    });
  }, []);

  const removeTemplate = useCallback(async (id) => {
    await dbDeleteTemplate(id);
    setTemplates((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const duplicateTemplate = useCallback(
    async (sourceId, newId, newLabel) => {
      const source = templates.find((t) => t.id === sourceId);
      if (!source) return;
      const duplicate = {
        ...JSON.parse(JSON.stringify(source)),
        id: newId,
        bankName: newLabel || source.bankName + ' (Copy)',
      };
      await upsertTemplate(duplicate);
      setTemplates((prev) => [...prev, duplicate]);
      return duplicate;
    },
    [templates]
  );

  return {
    templates,
    activeTemplate,
    calibration,
    loading,
    saveTemplate,
    removeTemplate,
    duplicateTemplate,
    updateCalibration,
    resetCalibration,
  };
}
