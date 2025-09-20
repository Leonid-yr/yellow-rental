'use client';

import { useState, useRef, useEffect } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import styles from './DatePicker.module.css';

const DatePicker = ({ selected, onChange, minDate, className, placeholderText, otherDate, isStartDate = true, side }) => {
  const { language } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(selected || new Date());
  const [selectedDate, setSelectedDate] = useState(selected);
  const [validationMessage, setValidationMessage] = useState('');
  const datePickerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (datePickerRef.current && !datePickerRef.current.contains(event.target)) {
        setIsOpen(false);
        setValidationMessage(''); // Очищаем сообщение при закрытии календаря
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Очищаем сообщение об ошибке при изменении другой даты
  useEffect(() => {
    if (validationMessage) {
      setValidationMessage('');
    }
  }, [otherDate]);

  // Синхронизируем внутреннее состояние с внешним пропом selected
  useEffect(() => {
    setSelectedDate(selected);
    if (selected) {
      setCurrentMonth(selected);
    }
  }, [selected]);

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDay = firstDay.getDay();
    
    const days = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDay; i++) {
      days.push(null);
    }
    
    // Add days of the month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    
    return days;
  };

  const goToPreviousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const validateDateRange = (startDate, endDate) => {
    if (!startDate || !endDate) return { isValid: true, message: '' };
    
    const diffTime = Math.abs(endDate - startDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 5) {
      return {
        isValid: false,
        message: language === 'ru' 
          ? 'Минимальный срок аренды - 5 дней' 
          : 'Minimum rental period is 5 days'
      };
    }
    
    if (diffDays > 90) {
      return {
        isValid: false,
        message: language === 'ru' 
          ? 'Максимальный срок аренды - 90 дней' 
          : 'Maximum rental period is 90 days'
      };
    }
    
    return { isValid: true, message: '' };
  };

  const handleDateSelect = (date) => {
    if (minDate && date < minDate) return;
    
    let validation = { isValid: true, message: '' };
    
    if (isStartDate && otherDate) {
      // Если выбираем дату начала и есть дата окончания
      validation = validateDateRange(date, otherDate);
    } else if (!isStartDate && otherDate) {
      // Если выбираем дату окончания и есть дата начала
      validation = validateDateRange(otherDate, date);
    }
    
    if (!validation.isValid) {
      setValidationMessage(validation.message);
      // Не закрываем календарь и не применяем дату при ошибке
      return;
    }
    
    setValidationMessage('');
    setSelectedDate(date);
    onChange(date);
    setIsOpen(false);
  };

  const formatDate = (date) => {
    if (!date) return '';
    return date.toLocaleDateString(language === 'ru' ? 'ru-RU' : 'en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const isToday = (date) => {
    if (!date) return false;
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isSelected = (date) => {
    if (!date || !selectedDate) return false;
    return date.toDateString() === selectedDate.toDateString();
  };

  const isDisabled = (date) => {
    if (!date) return false;
    return minDate && date < minDate;
  };

  const monthNames = {
    en: [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ],
    ru: [
      'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
      'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
    ]
  };

  const days = getDaysInMonth(currentMonth);

  return (
    <div className={styles.datePicker} ref={datePickerRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`${styles.datePickerButton} ${className}`}
      >
        <span className={selectedDate ? styles.selectedText : styles.placeholderText}>
          {selectedDate ? formatDate(selectedDate) : placeholderText}
        </span>
        <Calendar className={styles.calendarIcon} />
      </button>

      {isOpen && (
        <div className={`${styles.calendar} ${styles[`calendar--${side}`]}`} >
          {/* Header */}
          <div className={styles.calendarHeader}>
            <button
              onClick={goToPreviousMonth}
              className={styles.navButton}
            >
              <ChevronLeft className={styles.navIcon} />
            </button>
            
            <h3 className={styles.monthTitle}>
              {monthNames[language][currentMonth.getMonth()]} {currentMonth.getFullYear()}
            </h3>
            
            <button
              onClick={goToNextMonth}
              className={styles.navButton}
            >
              <ChevronRight className={styles.navIcon} />
            </button>
          </div>

          {/* Day names */}
          <div className={styles.dayNames}>
            {(language === 'ru' 
              ? ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб']
              : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
            ).map((day) => (
              <div key={day} className={styles.dayName}>
                {day}
              </div>
            ))}
          </div>

          {/* Calendar grid */}
          <div className={styles.calendarGrid}>
            {days.map((day, index) => (
              <button
                key={index}
                onClick={() => day && handleDateSelect(day)}
                disabled={!day || isDisabled(day)}
                className={`
                  ${styles.dayButton}
                  ${!day ? styles.dayButtonEmpty : ''}
                  ${isToday(day) ? styles.dayButtonToday : ''}
                  ${isSelected(day) ? styles.dayButtonSelected : ''}
                  ${isDisabled(day) ? styles.dayButtonDisabled : ''}
                `}
              >
                {day ? day.getDate() : ''}
              </button>
            ))}
          </div>

          {/* Validation message */}
          {validationMessage && (
            <div className={styles.validationMessage}>
              <span className={styles.validationText}>{validationMessage}</span>
            </div>
          )}

          {/* Today button */}
          <div className={styles.todaySection}>
            <button
              onClick={() => handleDateSelect(new Date())}
              className={styles.todayButton}
            >
              {language === 'ru' ? 'Сегодня' : 'Today'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DatePicker;
