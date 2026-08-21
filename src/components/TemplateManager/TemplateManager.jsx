/**
 * TemplateManager — List, duplicate, edit, and delete cheque templates.
 */

import React, { useState } from 'react';
import './TemplateManager.css';

export default function TemplateManager({
  templates,
  activeTemplateId,
  onSelectTemplate,
  onDuplicateTemplate,
  onSaveTemplate,
  onDeleteTemplate,
}) {
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState(null);
  const [showDuplicateModal, setShowDuplicateModal] = useState(false);
  const [duplicateSource, setDuplicateSource] = useState(null);
  const [newTemplateName, setNewTemplateName] = useState('');
  const [newTemplateId, setNewTemplateId] = useState('');

  const handleStartEdit = (template) => {
    setEditingId(template.id);
    setEditData(JSON.parse(JSON.stringify(template)));
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditData(null);
  };

  const handleSaveEdit = () => {
    if (editData) {
      onSaveTemplate(editData);
    }
    setEditingId(null);
    setEditData(null);
  };

  const handleFieldChange = (fieldKey, prop, lineIdx, value) => {
    if (!editData) return;
    const updated = { ...editData };
    const field = updated.fields[fieldKey];

    if (lineIdx !== null && field.lines) {
      field.lines[lineIdx] = { ...field.lines[lineIdx], [prop]: parseFloat(value) || 0 };
    } else {
      field[prop] = parseFloat(value) || 0;
    }

    setEditData(updated);
  };

  const handleDuplicate = (template) => {
    setDuplicateSource(template);
    setNewTemplateName(template.bankName + ' (Copy)');
    setNewTemplateId(template.id + '-copy-' + Date.now());
    setShowDuplicateModal(true);
  };

  const confirmDuplicate = () => {
    if (duplicateSource && newTemplateId) {
      onDuplicateTemplate(duplicateSource.id, newTemplateId, newTemplateName);
    }
    setShowDuplicateModal(false);
    setDuplicateSource(null);
  };

  return (
    <div className="template-manager">
      <div className="page-header">
        <h2 className="page-title">🏦 Templates</h2>
        <p className="page-subtitle">
          Manage cheque templates for different banks and branches
        </p>
      </div>

      <div className="template-list">
        {templates.map((t) => (
          <div
            key={t.id}
            className={`template-card ${t.id === activeTemplateId ? 'selected' : ''}`}
          >
            {editingId === t.id && editData ? (
              /* Edit mode */
              <div className="template-edit">
                <div className="form-group">
                  <label>Bank Name</label>
                  <input
                    type="text"
                    value={editData.bankName}
                    onChange={(e) =>
                      setEditData({ ...editData, bankName: e.target.value })
                    }
                  />
                </div>
                <div className="form-group">
                  <label>Branch Name</label>
                  <input
                    type="text"
                    value={editData.branchName}
                    onChange={(e) =>
                      setEditData({ ...editData, branchName: e.target.value })
                    }
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Width (mm)</label>
                    <input
                      type="number"
                      value={editData.pageWidthMm}
                      onChange={(e) =>
                        setEditData({
                          ...editData,
                          pageWidthMm: parseFloat(e.target.value) || 190,
                        })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label>Height (mm)</label>
                    <input
                      type="number"
                      value={editData.pageHeightMm}
                      onChange={(e) =>
                        setEditData({
                          ...editData,
                          pageHeightMm: parseFloat(e.target.value) || 88,
                        })
                      }
                    />
                  </div>
                </div>

                <h4 className="mt-md mb-sm">Field Coordinates</h4>

                {/* Payee */}
                <div className="template-field-edit">
                  <strong>Payee</strong>
                  {editData.fields.payee?.lines.map((line, i) => (
                    <div key={i} className="form-row" style={{ fontSize: '0.8125rem' }}>
                      <span className="text-muted">Line {i + 1}:</span>
                      <div className="form-group">
                        <label>X</label>
                        <input
                          type="number"
                          step="0.5"
                          value={line.xMm}
                          onChange={(e) => handleFieldChange('payee', 'xMm', i, e.target.value)}
                        />
                      </div>
                      <div className="form-group">
                        <label>Y</label>
                        <input
                          type="number"
                          step="0.5"
                          value={line.yMm}
                          onChange={(e) => handleFieldChange('payee', 'yMm', i, e.target.value)}
                        />
                      </div>
                      <div className="form-group">
                        <label>Max W</label>
                        <input
                          type="number"
                          step="0.5"
                          value={line.maxWidthMm}
                          onChange={(e) => handleFieldChange('payee', 'maxWidthMm', i, e.target.value)}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Date */}
                <div className="template-field-edit">
                  <strong>Date</strong>
                  <div className="form-row">
                    <div className="form-group">
                      <label>X</label>
                      <input
                        type="number"
                        step="0.5"
                        value={editData.fields.date?.xMm}
                        onChange={(e) => handleFieldChange('date', 'xMm', null, e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label>Y</label>
                      <input
                        type="number"
                        step="0.5"
                        value={editData.fields.date?.yMm}
                        onChange={(e) => handleFieldChange('date', 'yMm', null, e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label>Box W</label>
                      <input
                        type="number"
                        step="0.5"
                        value={editData.fields.date?.boxWidthMm}
                        onChange={(e) => handleFieldChange('date', 'boxWidthMm', null, e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                {/* Amount Words */}
                <div className="template-field-edit">
                  <strong>Amount Words</strong>
                  {editData.fields.amountWords?.lines.map((line, i) => (
                    <div key={i} className="form-row" style={{ fontSize: '0.8125rem' }}>
                      <span className="text-muted">Line {i + 1}:</span>
                      <div className="form-group">
                        <label>X</label>
                        <input
                          type="number"
                          step="0.5"
                          value={line.xMm}
                          onChange={(e) => handleFieldChange('amountWords', 'xMm', i, e.target.value)}
                        />
                      </div>
                      <div className="form-group">
                        <label>Y</label>
                        <input
                          type="number"
                          step="0.5"
                          value={line.yMm}
                          onChange={(e) => handleFieldChange('amountWords', 'yMm', i, e.target.value)}
                        />
                      </div>
                      <div className="form-group">
                        <label>Max W</label>
                        <input
                          type="number"
                          step="0.5"
                          value={line.maxWidthMm}
                          onChange={(e) => handleFieldChange('amountWords', 'maxWidthMm', i, e.target.value)}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Amount Figures */}
                <div className="template-field-edit">
                  <strong>Amount Figures</strong>
                  <div className="form-row">
                    <div className="form-group">
                      <label>X</label>
                      <input
                        type="number"
                        step="0.5"
                        value={editData.fields.amountFigures?.xMm}
                        onChange={(e) => handleFieldChange('amountFigures', 'xMm', null, e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label>Y</label>
                      <input
                        type="number"
                        step="0.5"
                        value={editData.fields.amountFigures?.yMm}
                        onChange={(e) => handleFieldChange('amountFigures', 'yMm', null, e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label>Max W</label>
                      <input
                        type="number"
                        step="0.5"
                        value={editData.fields.amountFigures?.maxWidthMm}
                        onChange={(e) => handleFieldChange('amountFigures', 'maxWidthMm', null, e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex gap-sm mt-md">
                  <button className="btn btn-primary btn-sm" onClick={handleSaveEdit}>
                    Save Changes
                  </button>
                  <button className="btn btn-ghost btn-sm" onClick={handleCancelEdit}>
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              /* View mode */
              <>
                <div className="template-card-header">
                  <div>
                    <div className="template-card-bank">{t.bankName}</div>
                    <div className="template-card-branch">{t.branchName}</div>
                  </div>
                  {t.id === activeTemplateId && (
                    <span className="template-card-active">Active</span>
                  )}
                </div>
                <div className="template-card-meta">
                  {t.pageWidthMm}mm × {t.pageHeightMm}mm
                </div>
                <div className="template-card-actions">
                  {t.id !== activeTemplateId && (
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => onSelectTemplate(t.id)}
                    >
                      Use
                    </button>
                  )}
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleStartEdit(t)}
                  >
                    Edit
                  </button>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleDuplicate(t)}
                  >
                    Duplicate
                  </button>
                  {templates.length > 1 && (
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => {
                        if (confirm(`Delete template "${t.bankName} — ${t.branchName}"?`)) {
                          onDeleteTemplate(t.id);
                        }
                      }}
                    >
                      🗑️
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        ))}
      </div>

      {/* Duplicate Modal */}
      {showDuplicateModal && (
        <div className="modal-overlay" onClick={() => setShowDuplicateModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3 className="modal-title">Duplicate Template</h3>
            <div className="form-group">
              <label>New Bank/Label Name</label>
              <input
                type="text"
                value={newTemplateName}
                onChange={(e) => setNewTemplateName(e.target.value)}
                autoFocus
              />
            </div>
            <div className="modal-actions">
              <button
                className="btn btn-ghost"
                onClick={() => setShowDuplicateModal(false)}
              >
                Cancel
              </button>
              <button className="btn btn-primary" onClick={confirmDuplicate}>
                Duplicate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
