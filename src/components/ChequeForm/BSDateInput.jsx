/**
 * BSDateInput — 3-box Bikram Sambat date input (DD / MM / YYYY).
 * Defaults to today's BS date. Validates against the BS calendar.
 */

import React, { useState, useRef, useEffect } from 'react';
import { todayBS, isValidBS, bsMonthDays } from '../../utils/bsDateUtils.js';
import './BSDateInput.css';

export default function BSDateInput({ value, onChange }) {
  const today = todayBS();
  const [day, setDay] = useState(value?.day ? String(value.day).padStart(2, '0') : String(today.day).padStart(2, '0'));
  const [month, setMonth] = useState(value?.month ? String(value.month).padStart(2, '0') : String(today.month).padStart(2, '0'));
  const [year, setYear] = useState(value?.year ? String(value.year) : String(today.year));
  const [error, setError] = useState('');

  const monthRef = useRef(null);
  const yearRef = useRef(null);

  // Emit changes
  useEffect(() => {
    const d = parseInt(day, 10);
    const m = parseInt(month, 10);
    const y = parseInt(year, 10);

    if (day && month && year.length === 4) {
      if (isValidBS(y, m, d)) {
        setError('');
        onChange({ year: y, month: m, day: d });
      } else {
        setError('Invalid BS date');
      }
    }
  }, [day, month, year]);

  const handleDayChange = (e) => {
    const val = e.target.value.replace(/\D/g, '').slice(0, 2);
    setDay(val);
    if (val.length === 2) monthRef.current?.focus();
  };

  const handleMonthChange = (e) => {
    const val = e.target.value.replace(/\D/g, '').slice(0, 2);
    setMonth(val);
    if (val.length === 2) yearRef.current?.focus();
  };

  const handleYearChange = (e) => {
    const val = e.target.value.replace(/\D/g, '').slice(0, 4);
    setYear(val);
  };

  return (
    <div className="bs-date-input">
      <div className="bs-date-boxes">
        <div className="bs-date-group">
          <input
            id="bs-date-day"
            type="text"
            className="bs-date-box"
            value={day}
            onChange={handleDayChange}
            placeholder="DD"
            maxLength={2}
            inputMode="numeric"
          />
          <span className="bs-date-label">Day</span>
        </div>
        <span className="bs-date-sep">/</span>
        <div className="bs-date-group">
          <input
            id="bs-date-month"
            type="text"
            className="bs-date-box"
            value={month}
            onChange={handleMonthChange}
            placeholder="MM"
            maxLength={2}
            ref={monthRef}
            inputMode="numeric"
          />
          <span className="bs-date-label">Month</span>
        </div>
        <span className="bs-date-sep">/</span>
        <div className="bs-date-group">
          <input
            id="bs-date-year"
            type="text"
            className="bs-date-box bs-date-box-year"
            value={year}
            onChange={handleYearChange}
            placeholder="YYYY"
            maxLength={4}
            ref={yearRef}
            inputMode="numeric"
          />
          <span className="bs-date-label">Year (BS)</span>
        </div>
      </div>
      {error && <div className="bs-date-error">{error}</div>}
    </div>
  );
}
