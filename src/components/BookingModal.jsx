'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { createPortal } from 'react-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { getTranslation } from '../locales/translations';
import { X } from 'lucide-react';
import DatePicker from './DatePicker';
import TimePicker from './TimePicker';
import LocationPicker from './LocationPicker';
import styles from './BookingModal.module.css';

const BookingModal = ({ isOpen, onClose, scooter }) => {
  const { language } = useLanguage();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  
  const [formData, setFormData] = useState({
    startDate: null,
    endDate: null,
    startTime: '',
    endTime: '',
    location: ''
  });

  const [errors, setErrors] = useState({});

  // Убеждаемся, что компонент смонтирован на клиенте
  useEffect(() => {
    setMounted(true);
  }, []);

  // Получаем данные скутера
  const bikeData = scooter?.addBike || {};
  const brand = bikeData.brand || '';
  const model = bikeData.model || '';

  // Опции для выбора места
  const locationOptions = [
    { value: 'self-pickup', label: language === 'ru' ? 'Сам заберу' : 'Self Pickup' },
    { value: 'airport', label: language === 'ru' ? 'Аэропорт Пхукета' : 'Phuket Airport' },
    { value: 'patong', label: language === 'ru' ? 'Пляж Патонг' : 'Patong Beach' },
    { value: 'kata', label: language === 'ru' ? 'Пляж Ката' : 'Kata Beach' },
    { value: 'karon', label: language === 'ru' ? 'Пляж Карон' : 'Karon Beach' },
    { value: 'kata-noi', label: language === 'ru' ? 'Пляж Ката Ной' : 'Kata Noi Beach' },
    { value: 'nai-harn', label: language === 'ru' ? 'Пляж Най Харн' : 'Nai Harn Beach' },
    { value: 'rawai', label: language === 'ru' ? 'Пляж Равай' : 'Rawai Beach' },
    { value: 'phuket-town', label: language === 'ru' ? 'Пхукет Таун' : 'Phuket Town' },
    { value: 'kathu', label: language === 'ru' ? 'Кату' : 'Kathu' },
    { value: 'cherng-talay', label: language === 'ru' ? 'Чернг Талай' : 'Cherng Talay' },
    { value: 'bang-tao', label: language === 'ru' ? 'Пляж Банг Тао' : 'Bang Tao Beach' },
    { value: 'surin', label: language === 'ru' ? 'Пляж Сурин' : 'Surin Beach' },
    { value: 'kamala', label: language === 'ru' ? 'Пляж Камала' : 'Kamala Beach' }
  ];

  const handleInputChange = (name, value) => {
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Очищаем ошибку при изменении поля
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.startDate) {
      newErrors.startDate = language === 'ru' ? 'Выберите дату начала' : 'Select start date';
    }
    
    if (!formData.endDate) {
      newErrors.endDate = language === 'ru' ? 'Выберите дату окончания' : 'Select end date';
    }
    
    if (!formData.startTime) {
      newErrors.startTime = language === 'ru' ? 'Выберите время начала' : 'Select start time';
    }
    
    if (!formData.endTime) {
      newErrors.endTime = language === 'ru' ? 'Выберите время окончания' : 'Select end time';
    }
    
    if (!formData.location) {
      newErrors.location = language === 'ru' ? 'Выберите место получения' : 'Select pickup location';
    }

    // Проверяем срок аренды (5-90 дней)
    if (formData.startDate && formData.endDate) {
      const diffTime = Math.abs(formData.endDate - formData.startDate);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays < 5) {
        newErrors.endDate = language === 'ru' ? 'Минимальный срок аренды - 5 дней' : 'Minimum rental period is 5 days';
      } else if (diffDays > 90) {
        newErrors.endDate = language === 'ru' ? 'Максимальный срок аренды - 90 дней' : 'Maximum rental period is 90 days';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    // Создаем параметры для URL
    const params = new URLSearchParams({
      startDate: formData.startDate.toISOString().split('T')[0],
      endDate: formData.endDate.toISOString().split('T')[0],
      startTime: formData.startTime,
      endTime: formData.endTime,
      location: formData.location,
      brand: brand,
      model: model
    });

    // Переходим на страницу scooters с параметрами
    router.push(`/scooters?${params.toString()}`);
  };

  const handleClose = () => {
    setFormData({
      startDate: null,
      endDate: null,
      startTime: '',
      endTime: '',
      location: ''
    });
    setErrors({});
    onClose();
  };

  if (!isOpen || !mounted) return null;

  const modalContent = (
    <div className={styles.modalOverlay} onClick={handleClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>
            {language === 'ru' ? 'Проверить доступность' : 'Check Availability'}
          </h2>
          <button className={styles.closeButton} onClick={handleClose}>
            <X className={styles.closeIcon} />
          </button>
        </div>

        {/* Scooter Info */}
        <div className={styles.scooterInfo}>
          <h3 className={styles.scooterName}>
            {brand} {model}
          </h3>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className={styles.form}>
          {/* Date Fields */}
          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label className={styles.label}>
                {language === 'ru' ? 'Дата начала' : 'Start Date'}
              </label>
              <DatePicker
                selected={formData.startDate}
                onChange={(date) => handleInputChange('startDate', date)}
                minDate={new Date()}
                placeholderText={language === 'ru' ? 'Выберите дату' : 'Select date'}
                otherDate={formData.endDate}
                isStartDate={true}
                className={errors.startDate ? styles.inputError : ''}
              />
              {errors.startDate && <span className={styles.errorText}>{errors.startDate}</span>}
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>
                {language === 'ru' ? 'Дата окончания' : 'End Date'}
              </label>
              <DatePicker
                selected={formData.endDate}
                onChange={(date) => handleInputChange('endDate', date)}
                minDate={formData.startDate || new Date()}
                placeholderText={language === 'ru' ? 'Выберите дату' : 'Select date'}
                otherDate={formData.startDate}
                isStartDate={false}
                className={errors.endDate ? styles.inputError : ''}
              />
              {errors.endDate && <span className={styles.errorText}>{errors.endDate}</span>}
            </div>
          </div>

          {/* Time Fields */}
          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label className={styles.label}>
                {language === 'ru' ? 'Время начала' : 'Start Time'}
              </label>
              <TimePicker
                value={formData.startTime}
                onChange={(time) => handleInputChange('startTime', time)}
                placeholder={language === 'ru' ? 'Выберите время' : 'Select time'}
                className={errors.startTime ? styles.inputError : ''}
              />
              {errors.startTime && <span className={styles.errorText}>{errors.startTime}</span>}
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>
                {language === 'ru' ? 'Время окончания' : 'End Time'}
              </label>
              <TimePicker
                value={formData.endTime}
                onChange={(time) => handleInputChange('endTime', time)}
                placeholder={language === 'ru' ? 'Выберите время' : 'Select time'}
                className={errors.endTime ? styles.inputError : ''}
              />
              {errors.endTime && <span className={styles.errorText}>{errors.endTime}</span>}
            </div>
          </div>

          {/* Location Field */}
          <div className={styles.formGroup}>
            <label className={styles.label}>
              {language === 'ru' ? 'Место получения' : 'Pickup Location'}
            </label>
            <LocationPicker
              value={formData.location}
              onChange={(location) => handleInputChange('location', location)}
              options={locationOptions}
              placeholder={language === 'ru' ? 'Выберите место' : 'Select location'}
              className={errors.location ? styles.inputError : ''}
            />
            {errors.location && <span className={styles.errorText}>{errors.location}</span>}
          </div>

          {/* Buttons */}
          <div className={styles.buttonGroup}>
            <button type="button" onClick={handleClose} className={styles.cancelButton}>
              {language === 'ru' ? 'Отмена' : 'Cancel'}
            </button>
            <button type="submit" className={styles.submitButton}>
              {language === 'ru' ? 'Найти скутеры' : 'Find Scooters'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};

export default BookingModal;
