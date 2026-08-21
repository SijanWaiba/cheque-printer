/**
 * IndexedDB wrapper for Cheque Printer app.
 * Uses idb-keyval for simple key-value storage.
 *
 * Stores:
 *   - templates   → Array of template objects
 *   - payees      → Array of payee objects
 *   - printLog    → Array of print log entries
 *   - settings    → User settings (language, last template, comma style)
 *   - calibration → Per-template calibration offsets
 */

import { get, set, del, keys } from 'idb-keyval';

/* ---- Generic helpers ---- */

export async function dbGet(key) {
  try {
    return await get(key);
  } catch (err) {
    console.error(`[db] Error reading key "${key}":`, err);
    return undefined;
  }
}

export async function dbSet(key, value) {
  try {
    await set(key, value);
  } catch (err) {
    console.error(`[db] Error writing key "${key}":`, err);
  }
}

export async function dbDel(key) {
  try {
    await del(key);
  } catch (err) {
    console.error(`[db] Error deleting key "${key}":`, err);
  }
}

export async function dbKeys() {
  try {
    return await keys();
  } catch (err) {
    console.error('[db] Error reading keys:', err);
    return [];
  }
}

/* ---- Templates ---- */

export async function getTemplates() {
  return (await dbGet('templates')) || [];
}

export async function saveTemplates(templates) {
  await dbSet('templates', templates);
}

export async function getTemplateById(id) {
  const templates = await getTemplates();
  return templates.find((t) => t.id === id) || null;
}

export async function upsertTemplate(template) {
  const templates = await getTemplates();
  const idx = templates.findIndex((t) => t.id === template.id);
  if (idx >= 0) {
    templates[idx] = template;
  } else {
    templates.push(template);
  }
  await saveTemplates(templates);
}

export async function deleteTemplate(id) {
  const templates = await getTemplates();
  await saveTemplates(templates.filter((t) => t.id !== id));
}

/* ---- Payees ---- */

export async function getPayees() {
  return (await dbGet('payees')) || [];
}

export async function savePayees(payees) {
  await dbSet('payees', payees);
}

export async function upsertPayee(payee) {
  const payees = await getPayees();
  const idx = payees.findIndex((p) => p.id === payee.id);
  if (idx >= 0) {
    payees[idx] = payee;
  } else {
    payees.push(payee);
  }
  await savePayees(payees);
}

/* ---- Print Log ---- */

export async function getPrintLog() {
  return (await dbGet('printLog')) || [];
}

export async function addPrintLogEntry(entry) {
  const log = await getPrintLog();
  log.push(entry);
  await dbSet('printLog', log);
}

export async function clearPrintLog() {
  await dbSet('printLog', []);
}

/* ---- Settings ---- */

const DEFAULT_SETTINGS = {
  language: 'en',           // 'en' | 'np'
  lastTemplateId: 'nmb-kantipath-v1',
  commaStyle: 'nepali',     // 'nepali' | 'english'
};

export async function getSettings() {
  const stored = await dbGet('settings');
  return { ...DEFAULT_SETTINGS, ...(stored || {}) };
}

export async function updateSettings(partial) {
  const current = await getSettings();
  await dbSet('settings', { ...current, ...partial });
}

/* ---- Calibration Offsets (per template) ---- */

export async function getCalibration(templateId) {
  const all = (await dbGet('calibration')) || {};
  return all[templateId] || null;
}

export async function saveCalibration(templateId, offsets) {
  const all = (await dbGet('calibration')) || {};
  all[templateId] = offsets;
  await dbSet('calibration', all);
}
