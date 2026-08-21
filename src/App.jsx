import React, { useState } from 'react';
import ChequeForm from './components/ChequeForm/ChequeForm.jsx';
import ChequePreview from './components/ChequePreview/ChequePreview.jsx';
import PrintView from './components/PrintView/PrintView.jsx';
import CalibrationScreen from './components/CalibrationScreen/CalibrationScreen.jsx';
import PrintLog from './components/PrintLog/PrintLog.jsx';
import TemplateManager from './components/TemplateManager/TemplateManager.jsx';
import PrintReminderModal from './components/PrintView/PrintReminderModal.jsx';

import { useTemplate } from './hooks/useTemplate.js';
import { usePayees } from './hooks/usePayees.js';
import { usePrintLog } from './hooks/usePrintLog.js';
import { useSettings } from './hooks/useSettings.js';

import { formatAmountFigures } from './utils/formatAmount.js';
import { amountToWordsEN } from './converters/numberToWordsEN.js';
import { amountToWordsNP } from './converters/numberToWordsNP.js';

import './App.css';

export default function App() {
  const [activeTab, setActiveTab] = useState('form');
  const [formData, setFormData] = useState({});
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [pendingPrintData, setPendingPrintData] = useState(null);

  const { settings, updateSettings, loading: loadingSettings } = useSettings();
  const {
    templates,
    activeTemplate,
    calibration,
    loading: loadingTemplates,
    saveTemplate,
    removeTemplate,
    duplicateTemplate,
    updateCalibration,
    resetCalibration,
  } = useTemplate(settings.lastTemplateId);

  const { payees, addPayee, touchPayee } = usePayees();
  const { log, addEntry, clearLog, downloadCSV } = usePrintLog();

  const handleTemplateChange = (templateId) => {
    updateSettings({ lastTemplateId: templateId });
  };

  const handlePrintRequest = (data) => {
    setPendingPrintData(data);
    setShowPrintModal(true);
  };

  const executePrint = async () => {
    setShowPrintModal(false);
    if (!pendingPrintData || !activeTemplate) return;

    // Log the print
    await addEntry({
      templateId: activeTemplate.id,
      payeeName: pendingPrintData.payeeName,
      date: pendingPrintData.dateStr,
      amountFigures: pendingPrintData.amountFigures,
      amountWordsRendered: pendingPrintData.amountWords,
      language: pendingPrintData.language,
    });

    // Touch the payee to update MRU
    const existingPayee = payees.find(
      (p) => p.name.toLowerCase() === pendingPrintData.payeeName.toLowerCase()
    );
    if (existingPayee) {
      touchPayee(existingPayee.id);
    } else {
      addPayee(pendingPrintData.payeeName);
    }

    // Trigger browser print
    setTimeout(() => {
      window.print();
    }, 100);
  };

  if (loadingSettings || loadingTemplates) {
    return <div className="app-loading">Loading...</div>;
  }

  return (
    <div className="app-shell">
      {/* Sidebar Navigation */}
      <aside className="sidebar no-print">
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <div className="sidebar-logo-icon">C</div>
            <div>
              <div className="sidebar-logo-text">Cheque Printer</div>
              <div className="sidebar-logo-sub">Nepali Banks</div>
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <button
            className={`nav-item ${activeTab === 'form' ? 'active' : ''}`}
            onClick={() => setActiveTab('form')}
          >
            <span className="nav-icon">✍️</span> Write Cheque
          </button>
          <button
            className={`nav-item ${activeTab === 'calibration' ? 'active' : ''}`}
            onClick={() => setActiveTab('calibration')}
          >
            <span className="nav-icon">⚙️</span> Calibration
          </button>
          <button
            className={`nav-item ${activeTab === 'templates' ? 'active' : ''}`}
            onClick={() => setActiveTab('templates')}
          >
            <span className="nav-icon">🏦</span> Templates
          </button>
          <button
            className={`nav-item ${activeTab === 'log' ? 'active' : ''}`}
            onClick={() => setActiveTab('log')}
          >
            <span className="nav-icon">📋</span> Print Log
          </button>
        </nav>

        <div className="sidebar-footer">
          <p>Version 1.0.0</p>
          <p>Local Data Only</p>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main-content no-print">
        {activeTab === 'form' && (
          <div className="layout-form-preview">
            <div className="layout-form-col">
              <div className="page-header">
                <h2 className="page-title">Write Cheque</h2>
                <p className="page-subtitle">Fill in the details to print</p>
              </div>
              <ChequeForm
                initialData={formData}
                templates={templates}
                activeTemplateId={settings.lastTemplateId}
                onTemplateChange={handleTemplateChange}
                settings={settings}
                onSettingsChange={updateSettings}
                payees={payees}
                onAddPayee={addPayee}
                onSelectPayee={touchPayee}
                onFormChange={setFormData}
                onPrint={handlePrintRequest}
              />
            </div>
            <div className="layout-preview-col">
              <ChequePreview
                template={activeTemplate}
                calibration={calibration}
                formData={formData}
              />
              <p className="text-muted" style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.8125rem' }}>
                Preview scaled for screen. Not actual size.
              </p>
            </div>
          </div>
        )}

        {activeTab === 'calibration' && (
          <CalibrationScreen
            template={activeTemplate}
            calibration={calibration}
            onUpdateCalibration={updateCalibration}
            onResetCalibration={resetCalibration}
            onTestPrint={() => handlePrintRequest(getSampleData(settings.language, settings.commaStyle))}
          />
        )}

        {activeTab === 'templates' && (
          <TemplateManager
            templates={templates}
            activeTemplateId={settings.lastTemplateId}
            onSelectTemplate={handleTemplateChange}
            onDuplicateTemplate={duplicateTemplate}
            onSaveTemplate={saveTemplate}
            onDeleteTemplate={removeTemplate}
          />
        )}

        {activeTab === 'log' && (
          <PrintLog
            log={log}
            onClearLog={clearLog}
            onDownloadCSV={downloadCSV}
          />
        )}
      </main>

      {/* Hidden Print View */}
      <PrintView
        template={activeTemplate}
        calibration={calibration}
        formData={pendingPrintData || formData}
      />

      {/* Modals */}
      {showPrintModal && (
        <PrintReminderModal
          onConfirm={executePrint}
          onCancel={() => setShowPrintModal(false)}
        />
      )}
    </div>
  );
}

function getSampleData(lang, commaStyle) {
  const amount = 125000;
  
  return {
    payeeName: 'Ram Prasad Sharma',
    date: { year: 2083, month: 4, day: 21 },
    dateStr: '21/04/2083',
    amount,
    language: lang,
    commaStyle,
    amountWords: lang === 'np' ? amountToWordsNP(amount) : amountToWordsEN(amount),
    amountFigures: formatAmountFigures(amount, lang, commaStyle),
  };
}
