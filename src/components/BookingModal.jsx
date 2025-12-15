'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import { createPortal } from 'react-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { getTranslation } from '../locales/translations';
import { X } from 'lucide-react';
import DatePicker from './DatePicker';
import TimePicker from './TimePicker';
import LocationPicker from './LocationPicker';
import PageLoader from './PageLoader';
import styles from './BookingModal.module.css';

const BookingModal = ({ isOpen, onClose, scooter }) => {
  const { language } = useLanguage();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const scrollPositionRef = useRef(0);
  const activeElementRef = useRef(null);
  
  const [formData, setFormData] = useState({
    startDate: null,
    endDate: null,
    startTime: '',
    endTime: '',
    deliveryLocation: ''
  });

  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  // Убеждаемся, что компонент смонтирован на клиенте
  useEffect(() => {
    setMounted(true);
  }, []);

  // Блокируем прокрутку страницы при открытии модального окна
  useEffect(() => {
    if (isOpen) {
      // Сохраняем текущую позицию прокрутки и активный элемент
      scrollPositionRef.current = window.pageYOffset || document.documentElement.scrollTop;
      activeElementRef.current = document.activeElement;
      
      // Блокируем прокрутку
      document.body.style.overflow = 'hidden';
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollPositionRef.current}px`;
      document.body.style.width = '100%';
    } else {
      // Восстанавливаем прокрутку
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      
      // Восстанавливаем позицию скролла без анимации
      window.scrollTo({
        top: scrollPositionRef.current,
        left: 0,
        behavior: 'instant'
      });
      
      // Убираем фокус с активного элемента, чтобы предотвратить скроллинг
      if (activeElementRef.current) {
        activeElementRef.current.blur();
      }
    }

    // Очистка при размонтировании
    return () => {
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
    };
  }, [isOpen]);

  // Получаем данные скутера
  const bikeData = scooter || {};
  const brand = bikeData.brand || '';
  const model = bikeData.model || '';
  const color = bikeData.color || '';
  // Цены доставки для каждой локации
  const deliveryPrices = {
    'self-pickup': 0,
    'kathu': 200,
    'phuket-town': 400,
    'patong': 400,
    'ko-kaeo': 400,
    'wichit': 400,
    'karon': 500,
    'kamala': 500,
    'chalong': 500,
    'kata': 600,
    'rawai': 600,
    'surin': 600,
    'bang-tao': 600,
    'nai-harn': 700,
    'bang-tao-north': 700,
    'thalang': 700,
    'pa-klok': 700,
    'nai-thon': 800,
    'airport': 1000,
    'mai-khao': 1000,
    'beyond-airport': 1200
  };

  // Опции для выбора места
  const locationOptions = [
    { value: 'self-pickup', label: language === 'ru' ? 'Сам заберу' : 'Self Pickup' },
    { value: 'patong', label: language === 'ru' ? 'Патонг' : 'Patong' },
    { value: 'ko-kaeo', label: language === 'ru' ? 'Кох Кай' : 'Ko Kaeo' },
    { value: 'wichit', label: language === 'ru' ? 'Вичит' : 'Wichit' },
    { value: 'karon', label: language === 'ru' ? 'Карон' : 'Karon' },
    { value: 'kamala', label: language === 'ru' ? 'Камала' : 'Kamala' },
    { value: 'chalong', label: language === 'ru' ? 'Чалонг' : 'Chalong' },
    { value: 'kata', label: language === 'ru' ? 'Ката' : 'Kata' },
    { value: 'rawai', label: language === 'ru' ? 'Равай' : 'Rawai' },
    { value: 'surin', label: language === 'ru' ? 'Сурин' : 'Surin' },
    { value: 'bang-tao', label: language === 'ru' ? 'Банг Тао' : 'Bang Tao' },
    { value: 'nai-harn', label: language === 'ru' ? 'Най Харн' : 'Nai Harn' },
    { value: 'bang-tao-north', label: language === 'ru' ? 'Север Банг Тао' : 'Bang Tao North' },
    { value: 'thalang', label: language === 'ru' ? 'Таланг' : 'Thalang' },
    { value: 'pa-klok', label: language === 'ru' ? 'Паклок' : 'Pa Klok' },
    { value: 'nai-thon', label: language === 'ru' ? 'Найтон' : 'Nai Thon' },
    { value: 'airport', label: language === 'ru' ? 'Аэропорт' : 'Airport' },
    { value: 'mai-khao', label: language === 'ru' ? 'Май Кхао' : 'Mai Khao' },
    { value: 'beyond-airport', label: language === 'ru' ? 'За аэропортом' : 'Beyond the airport' }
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
    
    if (!formData.deliveryLocation) {
      newErrors.deliveryLocation = language === 'ru' ? 'Выберите место получения' : 'Select pickup location';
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    // Показываем загрузочный экран
    setIsLoading(true);

    // Создаем параметры для URL (точно как в Header)
    const params = new URLSearchParams({
      startDate: formData.startDate.toISOString(),
      endDate: formData.endDate.toISOString(),
      startTime: formData.startTime,
      endTime: formData.endTime,
      deliveryLocation: formData.deliveryLocation,
      deliveryPrice: deliveryPrices[formData.deliveryLocation] || 0
    });

    // Добавляем параметры скутера, если они есть
    if (brand) {
      params.append('brand', brand);
    }
    if (model) {
      params.append('model', model);
    }
    if (color) {
      params.append('color', color);
    }

    try {
      // Закрываем модальное окно перед переходом
      handleClose();
      
      // Переходим на страницу scooters с параметрами
      await router.push(`/scooter?${params.toString()}`);
    } catch (error) {
      console.error('Navigation error:', error);
    } finally {
      // Скрываем загрузочный экран после завершения перехода
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      startDate: null,
      endDate: null,
      startTime: '',
      endTime: '',
      deliveryLocation: ''
    });
    setErrors({});
    onClose();
  };

  if (!isOpen || !mounted) return null;

  // Показываем загрузочный экран поверх модального окна
  if (isLoading) {
    return createPortal(
      <PageLoader 
        message={language === 'ru' ? 'Переход на страницу скутеров...' : 'Redirecting to scooters page...'} 
        size="large" 
      />, 
      document.body
    );
  }

  const modalContent = (
    <div className={styles.modalOverlay} onClick={handleClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.modalHeader}>
          <div className={styles.headerInfo}>
            <h2 className={styles.modalTitle}>
              {language === 'ru' ? 'Проверить доступность' : 'Check Availability'}
            </h2>
            <p className={styles.stepIndicator}>
                {language === 'ru' ? 'Выбор дат, времени и места доставки' : 'Select dates, time and delivery location'}
              </p>
          </div>
          <button className={styles.closeButton} onClick={handleClose}>
            <X className={styles.closeIcon} />
          </button>
        </div>

        {/* Scooter Info */}
        <div className={styles.scooterInfo}>
          <div className={styles.scooterImage}>
            <img 
              src={scooter?.imageUrl[0] }
              alt={`${brand} ${model}`}
            />
          </div>
          <div className={styles.scooterDetails}>
            <h3 className={styles.scooterName}>
              {brand} {model}
            </h3>
            <p className={styles.scooterDescription}>
              {language === 'ru' 
                ? 'Или альтернативные варианты скутеров' 
                : 'Or alternative scooter options'
              }
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className={styles.form}>
          {/* Start Date and Start Time */}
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
          </div>

          {/* End Date and End Time */}
          <div className={styles.formRow}>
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
              value={formData.deliveryLocation}
              onChange={(location) => handleInputChange('deliveryLocation', location)}
              options={locationOptions}
              placeholder={language === 'ru' ? 'Выберите место' : 'Select location'}
              className={errors.deliveryLocation ? styles.inputError : ''}
            />
            {errors.deliveryLocation && <span className={styles.errorText}>{errors.deliveryLocation}</span>}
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
