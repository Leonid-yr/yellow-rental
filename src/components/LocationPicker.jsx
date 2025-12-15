'use client';

import { useState, useRef, useEffect } from 'react';
import { MapPin, ChevronDown } from 'lucide-react';
import styles from './LocationPicker.module.css';

const LocationPicker = ({ value, onChange, options, className, placeholder }) => {
  const [isOpen, setIsOpen] = useState(false);
  const locationPickerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (locationPickerRef.current && !locationPickerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLocationSelect = (locationValue) => {
    onChange(locationValue);
    setIsOpen(false);
  };

  const selectedOption = options.find(option => option.value === value);

  return (
    <div className={styles.locationPicker} ref={locationPickerRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`${styles.locationPickerButton} ${className}`}
      >
        <span className={value ? styles.selectedText : styles.placeholderText}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown strokeWidth={1.5} className={`${styles.mapIcon} ${isOpen ? styles.chevronRotated : ''}`} />
      </button>

      {isOpen && (
        <div className={styles.dropdown}>
          {options.map((option) => (
            <button
              type="button"
              key={option.value}
              onClick={() => handleLocationSelect(option.value)}
              className={`${styles.locationOption} ${value === option.value ? styles.locationOptionSelected : ''}`}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default LocationPicker;

