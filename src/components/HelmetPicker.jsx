'use client';

import { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import styles from './HelmetPicker.module.css';

const HelmetPicker = ({ value, onChange, className, placeholder, language = 'ru' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const helmetPickerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (helmetPickerRef.current && !helmetPickerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const helmetOptions = [
    { value: '0', label: language === 'ru' ? 'Нет' : 'None' },
    { value: '1', label: '1' },
    { value: '2', label: '2' },
    { value: '3', label: '3' },
    { value: '4', label: '4' }
  ];

  const handleHelmetSelect = (helmetValue) => {
    onChange(helmetValue);
    setIsOpen(false);
  };

  const getSelectedLabel = () => {
    const option = helmetOptions.find(opt => opt.value === value);
    return option ? option.label : placeholder;
  };

  return (
    <div className={styles.helmetPicker} ref={helmetPickerRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`${styles.helmetPickerButton} ${className}`}
      >
        <span className={value ? styles.selectedText : styles.placeholderText}>
          {getSelectedLabel()}
        </span>
        <ChevronDown strokeWidth={1.5} className={`${styles.chevronIcon} ${isOpen ? styles.chevronRotated : ''}`} />
      </button>

      {isOpen && (
        <div className={styles.dropdown}>
          {helmetOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => handleHelmetSelect(option.value)}
              className={`${styles.helmetOption} ${value === option.value ? styles.helmetOptionSelected : ''}`}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default HelmetPicker;
