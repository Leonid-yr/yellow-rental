'use client';

import { useState, useRef, useEffect } from 'react';
import { Clock, ChevronDown } from 'lucide-react';
import styles from './TimePicker.module.css';

const TimePicker = ({ value, onChange, className, placeholder }) => {
  const [isOpen, setIsOpen] = useState(false);
  const timePickerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (timePickerRef.current && !timePickerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const timeSlots = [
    '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'
  ];

  const handleTimeSelect = (time) => {
    onChange(time);
    setIsOpen(false);
  };

  return (
    <div className={styles.timePicker} ref={timePickerRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`${styles.timePickerButton} ${className}`}
      >
        <span className={value ? styles.selectedText : styles.placeholderText}>
          {value || placeholder}
        </span>
        <ChevronDown strokeWidth={1.5} className={`${styles.clockIcon} ${isOpen ? styles.chevronRotated : ''}`} />
      </button>

      {isOpen && (
        <div className={styles.dropdown}>
          {timeSlots.map((time) => (
            <button
              type="button"
              key={time}
              onClick={() => handleTimeSelect(time)}
              className={`${styles.timeOption} ${value === time ? styles.timeOptionSelected : ''}`}
            >
              {time}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default TimePicker;

