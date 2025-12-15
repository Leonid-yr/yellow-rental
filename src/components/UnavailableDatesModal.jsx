import React, { useState, useEffect } from 'react';
import { X, Calendar, Save, Plus, Edit, Trash2, Check, X as XIcon } from 'lucide-react';
import DatePicker from './DatePicker';
import { useScrollLock } from '../hooks/useScrollLock';
import { useLanguage } from '../contexts/LanguageContext';
import { api } from '../utils/api';
import styles from './UnavailableDatesModal.module.css';

const UnavailableDatesModal = ({ isOpen, onClose, onSuccess, vehicle, user }) => {
  const { language } = useLanguage();
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [existingPeriods, setExistingPeriods] = useState([]);
  const [editingIndex, setEditingIndex] = useState(null);
  const [editStartDate, setEditStartDate] = useState(null);
  const [editEndDate, setEditEndDate] = useState(null);
  const [loadingPeriods, setLoadingPeriods] = useState(false);

  useScrollLock(isOpen);

  useEffect(() => {
    if (isOpen && vehicle) {
      setStartDate(null);
      setEndDate(null);
      setError('');
      setSuccess(false);
      setEditingIndex(null);
      setEditStartDate(null);
      setEditEndDate(null);
      loadExistingPeriods();
    }
  }, [isOpen, vehicle]);

  const loadExistingPeriods = async () => {
    if (!vehicle?.id) return;
    
    setLoadingPeriods(true);
    try {
      const response = await api.getUnavailablePeriods(vehicle.id);
      if (response.success) {
        setExistingPeriods(response.data || []);
      }
    } catch (err) {
      console.error('Error loading periods:', err);
    } finally {
      setLoadingPeriods(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      onClose();
    }
  };

  // Helper function to format date as YYYY-MM-DD
  const formatDateString = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const formatDate = (date) => {
    if (!date) return '';
    
    let dateObj;
    
    // Handle different date formats
    if (typeof date === 'string') {
      // YYYY-MM-DD format or ISO string
      if (date.includes('-') && date.length === 10) {
        // YYYY-MM-DD format
        const [year, month, day] = date.split('-');
        dateObj = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
      } else {
        // ISO string
        dateObj = new Date(date);
      }
    } else if (date.toDate && typeof date.toDate === 'function') {
      // Firebase Timestamp
      dateObj = date.toDate();
    } else if (date.seconds) {
      // Firebase Timestamp object
      dateObj = new Date(date.seconds * 1000);
    } else if (date instanceof Date) {
      // Already a Date object
      dateObj = date;
    } else {
      // Try to convert to Date
      dateObj = new Date(date);
    }
    
    // Check if date is valid
    if (isNaN(dateObj.getTime())) {
      console.error('Invalid date:', date);
      return 'Invalid Date';
    }
    
    // Format date without time
    return dateObj.toLocaleDateString(language === 'ru' ? 'ru-RU' : 'en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  };

  const handleEditPeriod = (index, period) => {
    setEditingIndex(index);
    
    // Convert dates to Date objects for editing
    const convertToDate = (date) => {
      let dateObj;
      
      if (typeof date === 'string') {
        // YYYY-MM-DD format or ISO string
        if (date.includes('-') && date.length === 10) {
          // YYYY-MM-DD format
          const [year, month, day] = date.split('-');
          dateObj = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
        } else {
          // ISO string
          dateObj = new Date(date);
        }
      } else if (date.toDate && typeof date.toDate === 'function') {
        dateObj = date.toDate();
      } else if (date.seconds) {
        dateObj = new Date(date.seconds * 1000);
      } else if (date instanceof Date) {
        dateObj = date;
      } else {
        dateObj = new Date(date);
      }
      
      // Return date without time (set to midnight)
      return new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
    };
    
    setEditStartDate(convertToDate(period.startDate));
    setEditEndDate(convertToDate(period.endDate));
  };

  const handleCancelEdit = () => {
    setEditingIndex(null);
    setEditStartDate(null);
    setEditEndDate(null);
  };

  const handleSaveEdit = async () => {
    if (!editStartDate || !editEndDate) {
      setError(language === 'ru' ? 'Выберите даты начала и окончания периода' : 'Please select start and end dates');
      return;
    }

    if (editStartDate >= editEndDate) {
      setError(language === 'ru' ? 'Дата начала должна быть раньше даты окончания' : 'Start date must be before end date');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await api.updateUnavailablePeriod(
        vehicle.id,
        editingIndex,
        formatDateString(editStartDate),
        formatDateString(editEndDate)
      );
      
      await loadExistingPeriods();
      setEditingIndex(null);
      setEditStartDate(null);
      setEditEndDate(null);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error('Error updating period:', err);
      setError(language === 'ru' ? 'Ошибка при обновлении периода' : 'Error updating period');
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePeriod = async (index) => {
    if (!confirm(language === 'ru' ? 'Вы уверены, что хотите удалить этот период?' : 'Are you sure you want to delete this period?')) {
      return;
    }

    setLoading(true);
    setError('');

    try {
      await api.deleteUnavailablePeriod(vehicle.id, index);
      await loadExistingPeriods();
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error('Error deleting period:', err);
      setError(language === 'ru' ? 'Ошибка при удалении периода' : 'Error deleting period');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!startDate || !endDate) {
      setError(language === 'ru' ? 'Выберите даты начала и окончания периода' : 'Please select start and end dates');
      return;
    }

    if (startDate >= endDate) {
      setError(language === 'ru' ? 'Дата начала должна быть раньше даты окончания' : 'Start date must be before end date');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const unavailableData = {
        vehicleId: vehicle.id,
        startDate: formatDateString(startDate),
        endDate: formatDateString(endDate)
      };

      await api.createUnavailablePeriod(unavailableData);
      
      await loadExistingPeriods();
      setStartDate(null);
      setEndDate(null);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error('Error creating unavailable period:', err);
      setError(language === 'ru' ? 'Ошибка при сохранении дат недоступности' : 'Error saving unavailable dates');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className={styles.backdrop}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <div className={styles.titleSection}>
            <Calendar className={styles.icon} />
            <h2 className={styles.title}>
              {language === 'ru' ? 'Установить период недоступности' : 'Set Unavailable Period'}
            </h2>
          </div>
          <button 
            className={styles.closeBtn} 
            onClick={handleClose}
            disabled={loading}
          >
            <X size={20} />
          </button>
        </div>

        <div className={styles.content}>
          <div className={styles.vehicleInfo}>
            <h3 className={styles.vehicleTitle}>
              {vehicle.vehicleType === 'car' 
                ? (language === 'ru' ? 'Автомобиль' : 'Car')
                : (language === 'ru' ? 'Скутер/Мотоцикл' : 'Scooter/Motorcycle')
              }
            </h3>
            <p className={styles.vehicleDetails}>
              {vehicle.brand} {vehicle.model} ({vehicle.year})
            </p>
          </div>

          {/* Existing Periods */}
          <div className={styles.existingPeriods}>
            <h4 className={styles.sectionTitle}>
              {language === 'ru' ? 'Существующие периоды недоступности' : 'Existing Unavailable Periods'}
            </h4>
            
            {loadingPeriods ? (
              <div className={styles.loading}>
                {language === 'ru' ? 'Загрузка...' : 'Loading...'}
              </div>
            ) : existingPeriods.length === 0 ? (
              <div className={styles.noPeriods}>
                {language === 'ru' ? 'Периоды недоступности не установлены' : 'No unavailable periods set'}
              </div>
            ) : (
              <div className={styles.periodsList}>
                {existingPeriods.map((period, index) => (
                  <div key={index} className={styles.periodItem}>
                    {editingIndex === index ? (
                      <div className={styles.editForm}>
                        <div className={styles.editDates}>
                          <div className={styles.formGroup}>
                            <label className={styles.label}>
                              {language === 'ru' ? 'Дата начала' : 'Start Date'} *
                            </label>
                            <DatePicker
                              selected={editStartDate}
                              onChange={(date) => setEditStartDate(date)}
                              placeholderText={language === 'ru' ? 'Выберите дату' : 'Select date'}
                              minDate={new Date()}
                              isStartDate={true}
                              otherDate={editEndDate}
                            />
                          </div>
                          <div className={styles.formGroup}>
                            <label className={styles.label}>
                              {language === 'ru' ? 'Дата окончания' : 'End Date'} *
                            </label>
                            <DatePicker
                              selected={editEndDate}
                              onChange={(date) => setEditEndDate(date)}
                              placeholderText={language === 'ru' ? 'Выберите дату' : 'Select date'}
                              minDate={editStartDate || new Date()}
                              isStartDate={false}
                              otherDate={editStartDate}
                            />
                          </div>
                        </div>
                        <div className={styles.editActions}>
                          <button 
                            type="button" 
                            className={styles.saveBtn}
                            onClick={handleSaveEdit}
                            disabled={loading}
                          >
                            <Check size={16} />
                            {language === 'ru' ? 'Сохранить' : 'Save'}
                          </button>
                          <button 
                            type="button" 
                            className={styles.cancelBtn}
                            onClick={handleCancelEdit}
                            disabled={loading}
                          >
                            <XIcon size={16} />
                            {language === 'ru' ? 'Отмена' : 'Cancel'}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className={styles.periodDisplay}>
                        <div className={styles.periodDates}>
                          <span className={styles.periodDate}>
                            {formatDate(period.startDate)} - {formatDate(period.endDate)}
                          </span>
                          <span className={styles.periodCreated}>
                            {language === 'ru' ? 'Создан:' : 'Created:'} {formatDate(period.createdAt)}
                          </span>
                        </div>
                        <div className={styles.periodActions}>
                          <button 
                            type="button" 
                            className={styles.editBtn}
                            onClick={() => handleEditPeriod(index, period)}
                            disabled={loading}
                          >
                            <Edit size={16} />
                            {language === 'ru' ? 'Редактировать' : 'Edit'}
                          </button>
                          <button 
                            type="button" 
                            className={styles.deleteBtn}
                            onClick={() => handleDeletePeriod(index)}
                            disabled={loading}
                          >
                            <Trash2 size={16} />
                            {language === 'ru' ? 'Удалить' : 'Delete'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Add New Period */}
          <div className={styles.addPeriodSection}>
            <h4 className={styles.sectionTitle}>
              {language === 'ru' ? 'Добавить новый период недоступности' : 'Add New Unavailable Period'}
            </h4>
            
            <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.dateSection}>
              <div className={styles.formGroup}>
                <label className={styles.label}>
                  {language === 'ru' ? 'Дата начала недоступности' : 'Unavailable Start Date'} *
                </label>
                <DatePicker
                  selected={startDate}
                  onChange={(date) => setStartDate(date)}
                  placeholderText={language === 'ru' ? 'Выберите дату начала' : 'Select start date'}
                  minDate={new Date()}
                  isStartDate={true}
                  otherDate={endDate}
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>
                  {language === 'ru' ? 'Дата окончания недоступности' : 'Unavailable End Date'} *
                </label>
                <DatePicker
                  selected={endDate}
                  onChange={(date) => setEndDate(date)}
                  placeholderText={language === 'ru' ? 'Выберите дату окончания' : 'Select end date'}
                  minDate={startDate || new Date()}
                  isStartDate={false}
                  otherDate={startDate}
                />
              </div>
            </div>

            {error && (
              <div className={styles.error}>
                <span className={styles.errorText}>{error}</span>
              </div>
            )}

            {success && (
              <div className={styles.success}>
                <span className={styles.successText}>
                  {language === 'ru' 
                    ? 'Период недоступности успешно установлен!' 
                    : 'Unavailable period set successfully!'
                  }
                </span>
              </div>
            )}

              <div className={styles.addActions}>
                <button 
                  type="submit" 
                  className={styles.submitBtn}
                  disabled={loading || !startDate || !endDate}
                >
                  <Plus size={16} />
                  {loading 
                    ? (language === 'ru' ? 'Добавление...' : 'Adding...')
                    : (language === 'ru' ? 'Добавить период' : 'Add Period')
                  }
                </button>
              </div>
            </form>
          </div>

          <div className={styles.modalActions}>
            <button 
              type="button" 
              className={styles.modalCloseBtn}
              onClick={handleClose}
              disabled={loading}
            >
              {language === 'ru' ? 'Закрыть' : 'Close'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UnavailableDatesModal;
