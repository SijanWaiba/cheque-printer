/**
 * ChequeForm — Main input form for cheque details.
 *
 * Fields: Template picker, Payee name, BS date, Amount,
 * Language toggle, Comma style toggle.
 */

import React, { useState, useEffect, useMemo } from 'react';
import BSDateInput from './BSDateInput.jsx';
import PayeeAutocomplete from './PayeeAutocomplete.jsx';
import { todayBS, formatBS } from '../../utils/bsDateUtils.js';
import { numberToWordsEN, amountToWordsEN } from '../../converters/numberToWordsEN.js';
import { numberToWordsNP, amountToWordsNP } from '../../converters/numberToWordsNP.js';
import { formatAmountFigures } from '../../utils/formatAmount.js';
import './ChequeForm.css';

export default function ChequeForm({
  initialData,
  templates,
  activeTemplateId,
  onTemplateChange,
  settings,
  onSettingsChange,
  payees,
  onAddPayee,
  onSelectPayee,
  onFormChange,
  onPrint,
}) {
  const today = todayBS();
  const [payeeName, setPayeeName] = useState(initialData?.payeeName || '');
  const [date, setDate] = useState(initialData?.date || today);
  const [amount, setAmount] = useState(
    initialData?.amount ? String(initialData.amount) : ''
  );
  const [amountError, setAmountError] = useState('');

  const { language, commaStyle } = settings;

  // Derive computed fields
  const parsedAmount = useMemo(() => {
    const num = parseFloat(amount);
    return isNaN(num) || num < 0 ? 0 : num;
  }, [amount]);

  const amountWords = useMemo(() => {
    if (parsedAmount === 0) return '';
    return language === 'np'
      ? amountToWordsNP(parsedAmount)
      : amountToWordsEN(parsedAmount);
  }, [parsedAmount, language]);

  const amountFiguresFormatted = useMemo(() => {
    return formatAmountFigures(parsedAmount, language, commaStyle);
  }, [parsedAmount, language, commaStyle]);

  // Emit form state to parent
  useEffect(() => {
    onFormChange?.({
      payeeName,
      date,
      dateStr: formatBS(date.year, date.month, date.day),
      amount: parsedAmount,
      amountWords,
      amountFigures: amountFiguresFormatted,
      language,
      commaStyle,
    });
  }, [payeeName, date, parsedAmount, amountWords, amountFiguresFormatted, language, commaStyle]);

  const handleAmountChange = (e) => {
    const val = e.target.value;
    // Allow digits, one dot, up to 2 decimals
    if (val === '' || /^\d*\.?\d{0,2}$/.test(val)) {
      setAmount(val);
      const num = parseFloat(val);
      if (num > 9999999999) {
        setAmountError('Maximum amount is 999,99,99,999');
      } else {
        setAmountError('');
      }
    }
  };

  const handlePrint = () => {
    if (!payeeName.trim()) return;
    if (parsedAmount <= 0) return;
    onPrint?.({
      payeeName,
      date,
      dateStr: formatBS(date.year, date.month, date.day),
      amount: parsedAmount,
      amountWords,
      amountFigures: amountFiguresFormatted,
      language,
      commaStyle,
    });
  };

  const isValid = payeeName.trim() && parsedAmount > 0 && !amountError;

  return (
    <div className="cheque-form glass-card">
      <div className="form-section">
        <h3 className="form-section-title">Cheque Details</h3>

        {/* Template Picker */}
        {templates.length > 1 && (
          <div className="form-group">
            <label htmlFor="template-select">Bank / Template</label>
            <select
              id="template-select"
              value={activeTemplateId}
              onChange={(e) => onTemplateChange(e.target.value)}
            >
              {templates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.bankName} — {t.branchName}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Payee Name */}
        <div className="form-group">
          <label htmlFor="payee-input">Payee Name</label>
          <PayeeAutocomplete
            value={payeeName}
            onChange={setPayeeName}
            payees={payees}
            onAddPayee={onAddPayee}
            onSelectPayee={onSelectPayee}
          />
        </div>

        {/* Date (BS) */}
        <div className="form-group">
          <label>Date (Bikram Sambat)</label>
          <BSDateInput value={date} onChange={setDate} />
        </div>

        {/* Amount */}
        <div className="form-group">
          <label htmlFor="amount-input">Amount (NPR)</label>
          <input
            id="amount-input"
            type="text"
            value={amount}
            onChange={handleAmountChange}
            placeholder="e.g., 125000"
            inputMode="decimal"
          />
          {amountError && (
            <div className="form-hint" style={{ color: 'var(--accent-danger)' }}>
              {amountError}
            </div>
          )}
          {amountFiguresFormatted && (
            <div className="form-hint text-accent">
              {amountFiguresFormatted}
            </div>
          )}
        </div>

        {/* Amount in Words Preview */}
        {amountWords && (
          <div className="form-group">
            <label>Amount in Words</label>
            <div className={`amount-words-preview ${language === 'np' ? 'text-devanagari' : ''}`}>
              {amountWords}
            </div>
          </div>
        )}
      </div>

      {/* Settings Section */}
      <div className="form-section form-section-settings">
        <h3 className="form-section-title">Settings</h3>

        <div className="form-row">
          {/* Language Toggle */}
          <div className="form-group">
            <label>Language</label>
            <div className="lang-toggle">
              <button
                className={`lang-toggle-btn ${language === 'en' ? 'active' : ''}`}
                onClick={() => onSettingsChange({ language: 'en' })}
              >
                English
              </button>
              <button
                className={`lang-toggle-btn ${language === 'np' ? 'active' : ''}`}
                onClick={() => onSettingsChange({ language: 'np' })}
              >
                नेपाली
              </button>
            </div>
          </div>

          {/* Comma Style */}
          <div className="form-group">
            <label>Comma Style</label>
            <div className="comma-toggle">
              <button
                className={`comma-toggle-btn ${commaStyle === 'nepali' ? 'active' : ''}`}
                onClick={() => onSettingsChange({ commaStyle: 'nepali' })}
                title="1,25,000"
              >
                Nepali (1,25,000)
              </button>
              <button
                className={`comma-toggle-btn ${commaStyle === 'english' ? 'active' : ''}`}
                onClick={() => onSettingsChange({ commaStyle: 'english' })}
                title="125,000"
              >
                English (125,000)
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Print Button */}
      <div className="form-actions">
        <button
          id="btn-print-cheque"
          className={`btn btn-print btn-lg ${!isValid ? 'btn-disabled' : ''}`}
          onClick={handlePrint}
          disabled={!isValid}
        >
          🖨️ Print Cheque
        </button>
      </div>
    </div>
  );
}
