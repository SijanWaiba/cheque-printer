/**
 * PayeeAutocomplete — Text input with autocomplete dropdown for payees.
 * MRU-sorted, with inline "Add new" option.
 */

import React, { useState, useRef, useEffect } from 'react';
import './PayeeAutocomplete.css';

export default function PayeeAutocomplete({
  value,
  onChange,
  payees,
  onAddPayee,
  onSelectPayee,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [filtered, setFiltered] = useState([]);
  const wrapperRef = useRef(null);

  useEffect(() => {
    if (!value.trim()) {
      setFiltered(payees.slice(0, 8));
    } else {
      const lower = value.toLowerCase();
      const matches = payees.filter((p) =>
        p.name.toLowerCase().includes(lower)
      );
      setFiltered(matches.slice(0, 8));
    }
  }, [value, payees]);

  // Close on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleSelect = (payee) => {
    onChange(payee.name);
    onSelectPayee?.(payee.id);
    setIsOpen(false);
  };

  const handleAddNew = () => {
    if (value.trim()) {
      onAddPayee?.(value.trim());
      setIsOpen(false);
    }
  };

  const showAddNew =
    value.trim() &&
    !payees.some((p) => p.name.toLowerCase() === value.toLowerCase());

  return (
    <div className="payee-autocomplete" ref={wrapperRef}>
      <input
        id="payee-input"
        type="text"
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setIsOpen(true);
        }}
        onFocus={() => setIsOpen(true)}
        placeholder="Enter payee name"
        autoComplete="off"
      />
      {isOpen && (filtered.length > 0 || showAddNew) && (
        <div className="payee-dropdown">
          {filtered.map((p) => (
            <button
              key={p.id}
              className="payee-option"
              onClick={() => handleSelect(p)}
            >
              <span className="payee-option-name">{p.name}</span>
            </button>
          ))}
          {showAddNew && (
            <button
              className="payee-option payee-option-add"
              onClick={handleAddNew}
            >
              <span className="payee-option-icon">+</span>
              <span>Add "{value.trim()}"</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
