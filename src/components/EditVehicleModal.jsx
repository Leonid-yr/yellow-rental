'use client';

import { useState, useEffect, useRef } from 'react';
import { X, Upload, Image as ImageIcon, FileText, CheckCircle, Trash2, ChevronDown, Plus, DollarSign } from 'lucide-react';
import { api } from '../utils/api';
import { useLanguage } from '../contexts/LanguageContext';
import { useScrollLock } from '../hooks/useScrollLock';
import { storage } from '../lib/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import DatePicker from './DatePicker';
import styles from './EditVehicleModal.module.css';

const EditVehicleModal = ({ isOpen, onClose, onSuccess, vehicle, user }) => {
  const { language } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    vehicleType: '',
    brand: '',
    model: '',
    year: '',
    color: '',
    plateNumber: '',
    mileage: '',
    bodyType: '',
    engineVolume: '',
    comment: ''
  });
  const [bookFile, setBookFile] = useState(null);
  const [vehicleImages, setVehicleImages] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [errors, setErrors] = useState({});
  const [showSuccess, setShowSuccess] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isBodyTypeOpen, setIsBodyTypeOpen] = useState(false);
  const bodyTypeRef = useRef(null);
  const [pricingPeriods, setPricingPeriods] = useState([]);

  const bodyTypes = [
    { value: 'sedan', label: language === 'ru' ? 'Седан' : 'Sedan' },
    { value: 'hatchback', label: language === 'ru' ? 'Хэтчбек' : 'Hatchback' },
    { value: 'suv', label: language === 'ru' ? 'Внедорожник' : 'SUV' },
    { value: 'coupe', label: language === 'ru' ? 'Купе' : 'Coupe' },
    { value: 'convertible', label: language === 'ru' ? 'Кабриолет' : 'Convertible' },
    { value: 'wagon', label: language === 'ru' ? 'Универсал' : 'Wagon' },
    { value: 'pickup', label: language === 'ru' ? 'Пикап' : 'Pickup' },
    { value: 'van', label: language === 'ru' ? 'Фургон' : 'Van' },
    { value: 'truck', label: language === 'ru' ? 'Грузовик' : 'Truck' },
    { value: 'motorcycle', label: language === 'ru' ? 'Мотоцикл' : 'Motorcycle' },
    { value: 'scooter', label: language === 'ru' ? 'Скутер' : 'Scooter' }
  ];

  // Инициализация данных при открытии модального окна
  useEffect(() => {
    if (isOpen && vehicle) {
      setFormData({
        vehicleType: vehicle.vehicleType || '',
        brand: vehicle.brand || '',
        model: vehicle.model || '',
        year: vehicle.year || '',
        color: vehicle.color || '',
        plateNumber: vehicle.plateNumber || '',
        mileage: vehicle.mileage || '',
        bodyType: vehicle.bodyType || '',
        engineVolume: vehicle.engineVolume || '',
        comment: vehicle.comment || ''
      });
      
      // Преобразуем даты в объекты Date для pricingPeriods
      const formattedPricingPeriods = (vehicle.pricingPeriods || []).map(period => ({
        ...period,
        startDate: period.startDate ? (period.startDate.toDate ? period.startDate.toDate() : new Date(period.startDate)) : null,
        endDate: period.endDate ? (period.endDate.toDate ? period.endDate.toDate() : new Date(period.endDate)) : null
      }));
      
      setPricingPeriods(formattedPricingPeriods);
      setExistingImages(vehicle.vehicleImageUrls || []);
      setBookFile(null);
      setVehicleImages([]);
      setErrors({});
    }
  }, [isOpen, vehicle]);


  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.vehicleType) {
      newErrors.vehicleType = language === 'ru' ? 'Выберите тип транспортного средства' : 'Select vehicle type';
    }
    if (!formData.brand.trim()) {
      newErrors.brand = language === 'ru' ? 'Введите бренд' : 'Enter brand';
    }
    if (!formData.model.trim()) {
      newErrors.model = language === 'ru' ? 'Введите модель' : 'Enter model';
    }
    if (!formData.year) {
      newErrors.year = language === 'ru' ? 'Введите год' : 'Enter year';
    }
    if (!formData.color.trim()) {
      newErrors.color = language === 'ru' ? 'Введите цвет' : 'Enter color';
    }
    if (!formData.plateNumber.trim()) {
      newErrors.plateNumber = language === 'ru' ? 'Введите номер ТС' : 'Enter plate number';
    }
    if (!formData.mileage) {
      newErrors.mileage = language === 'ru' ? 'Введите пробег' : 'Enter mileage';
    }
    if (!formData.bodyType) {
      newErrors.bodyType = language === 'ru' ? 'Выберите тип кузова' : 'Select body type';
    }
    if (!formData.engineVolume) {
      newErrors.engineVolume = language === 'ru' ? 'Введите объем двигателя' : 'Enter engine volume';
    }

    // Проверяем расценки
    if (pricingPeriods.length === 0) {
      newErrors.pricingPeriods = language === 'ru' ? 'Добавьте хотя бы один период расценок' : 'Add at least one pricing period';
    } else {
      // Проверяем каждый период
      let totalDays = 0;
      pricingPeriods.forEach((period, index) => {
        if (!period.startDate) {
          newErrors[`pricingPeriod_${period.id}_startDate`] = language === 'ru' ? 'Выберите дату начала' : 'Select start date';
        }
        if (!period.endDate) {
          newErrors[`pricingPeriod_${period.id}_endDate`] = language === 'ru' ? 'Выберите дату окончания' : 'Select end date';
        }
        if (!period.dailyPrice || period.dailyPrice <= 0) {
          newErrors[`pricingPeriod_${period.id}_dailyPrice`] = language === 'ru' ? 'Введите стоимость посуточно' : 'Enter daily price';
        }
        if (!period.weeklyPrice || period.weeklyPrice <= 0) {
          newErrors[`pricingPeriod_${period.id}_weeklyPrice`] = language === 'ru' ? 'Введите стоимость за неделю' : 'Enter weekly price';
        }
        if (!period.twoWeeksPrice || period.twoWeeksPrice <= 0) {
          newErrors[`pricingPeriod_${period.id}_twoWeeksPrice`] = language === 'ru' ? 'Введите стоимость за 2 недели' : 'Enter two weeks price';
        }
        if (!period.monthlyPrice || period.monthlyPrice <= 0) {
          newErrors[`pricingPeriod_${period.id}_monthlyPrice`] = language === 'ru' ? 'Введите стоимость за месяц' : 'Enter monthly price';
        }

        // Вычисляем количество дней в периоде
        if (period.startDate && period.endDate) {
          const diffTime = Math.abs(period.endDate - period.startDate);
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // +1 чтобы включить оба дня
          totalDays += diffDays;
        }
      });

      // Проверяем общую продолжительность периодов
      if (totalDays < 365) {
        newErrors.pricingPeriods = language === 'ru' 
          ? 'Общая продолжительность всех периодов должна составлять минимум 365 дней (ближайший год)'
          : 'Total duration of all periods must be at least 365 days (next year)';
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

    setLoading(true);
    try {
      let bookUrl = vehicle.bookUrl;
      let vehicleImageUrls = vehicle.vehicleImageUrls || [];

      // Загружаем новый документ, если выбран
      if (bookFile) {
        const bookFileName = `${Date.now()}_${bookFile.name}`;
        const bookPath = `books/${bookFileName}`;
        bookUrl = await uploadFile(bookFile, bookPath);
      }

      // Загружаем новые фотографии транспорта
      if (vehicleImages.length > 0) {
        const newImageUrls = [];
        for (let i = 0; i < vehicleImages.length; i++) {
          const imageFileName = `${Date.now()}_${i}_${vehicleImages[i].name}`;
          const imagePath = `owner-cars/${imageFileName}`;
          const imageUrl = await uploadFile(vehicleImages[i], imagePath);
          newImageUrls.push(imageUrl);
        }
        vehicleImageUrls = [...existingImages, ...newImageUrls];
      } else {
        vehicleImageUrls = existingImages;
      }

      // Обновляем данные через API
      const vehicleData = {
        vehicleType: formData.vehicleType,
        brand: formData.brand,
        model: formData.model,
        year: formData.year,
        color: formData.color,
        plateNumber: formData.plateNumber,
        mileage: formData.mileage,
        bodyType: formData.bodyType,
        engineVolume: formData.engineVolume,
        comment: formData.comment,
        bookUrl,
        vehicleImageUrls,
        pricingPeriods: pricingPeriods.map(period => ({
          startDate: period.startDate,
          endDate: period.endDate,
          dailyPrice: parseFloat(period.dailyPrice) || 0,
          weeklyPrice: parseFloat(period.weeklyPrice) || 0,
          twoWeeksPrice: parseFloat(period.twoWeeksPrice) || 0,
          monthlyPrice: parseFloat(period.monthlyPrice) || 0
        }))
      };

      const response = await api.updateOwnerVehicle(vehicle.id, vehicleData);
      
      if (!response.success) {
        throw new Error(response.error || 'Failed to update vehicle');
      }
      
      // Показываем уведомление об успехе
      setShowSuccess(true);
      
      // Закрываем модальное окно через 2 секунды
      setTimeout(() => {
        setShowSuccess(false);
        onSuccess();
      }, 2000);
      
    } catch (error) {
      console.error('Error updating vehicle:', error);
      alert(language === 'ru' ? 'Ошибка при обновлении транспорта' : 'Error updating vehicle');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!showSuccess) {
      setFormData({
        vehicleType: '',
        brand: '',
        model: '',
        year: '',
        color: '',
        plateNumber: '',
        mileage: '',
        bodyType: '',
        engineVolume: '',
        comment: ''
      });
      setBookFile(null);
      setVehicleImages([]);
      setExistingImages([]);
      setPricingPeriods([]);
      setErrors({});
    }
    setShowSuccess(false);
    setShowDeleteConfirm(false);
    onClose();
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleBookFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setBookFile(file);
    }
  };

  const handleVehicleImagesChange = (e) => {
    const files = Array.from(e.target.files);
    setVehicleImages(prev => [...prev, ...files]);
  };

  const removeVehicleImage = (index) => {
    setVehicleImages(prev => prev.filter((_, i) => i !== index));
  };

  // Функция для загрузки файла в Firebase Storage
  const uploadFile = async (file, path) => {
    const storageRef = ref(storage, path);
    const snapshot = await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(snapshot.ref);
    return downloadURL;
  };

  const removeExistingImage = (index) => {
    setExistingImages(prev => prev.filter((_, i) => i !== index));
  };

  // Функция удаления транспорта
  const handleDeleteVehicle = async () => {
    if (!vehicle?.id) return;

    setLoading(true);
    try {
      await api.deleteOwnerVehicle(vehicle.id);
      setShowDeleteConfirm(false);
      setShowSuccess(true);
      
      // Закрываем модальное окно через 2 секунды
      setTimeout(() => {
        onSuccess();
      }, 2000);
    } catch (error) {
      console.error('Error deleting vehicle:', error);
      setErrors({ general: language === 'ru' ? 'Ошибка при удалении транспорта' : 'Error deleting vehicle' });
    } finally {
      setLoading(false);
    }
  };

  const getSelectedBodyTypeLabel = () => {
    const selectedType = bodyTypes.find(type => type.value === formData.bodyType);
    return selectedType ? selectedType.label : (language === 'ru' ? 'Выберите тип кузова' : 'Select body type');
  };

  // Функции для работы с периодами расценок
  const addPricingPeriod = () => {
    const newPeriod = {
      id: Date.now(),
      startDate: null,
      endDate: null,
      dailyPrice: '',
      weeklyPrice: '',
      twoWeeksPrice: '',
      monthlyPrice: ''
    };
    setPricingPeriods([...pricingPeriods, newPeriod]);
  };

  const removePricingPeriod = (id) => {
    setPricingPeriods(pricingPeriods.filter(period => period.id !== id));
  };

  const updatePricingPeriod = (id, field, value) => {
    setPricingPeriods(pricingPeriods.map(period => 
      period.id === id ? { ...period, [field]: value } : period
    ));
  };

  // Запрещаем скроллинг при открытии модального окна
  useScrollLock(isOpen);

  // Обработчик клика вне выпадающего списка
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (bodyTypeRef.current && !bodyTypeRef.current.contains(event.target)) {
        setIsBodyTypeOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!isOpen) return null;

  return (
    <div className={styles.overlay}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2 className={styles.title}>
            {language === 'ru' ? 'Редактировать транспорт' : 'Edit Vehicle'}
          </h2>
          <button onClick={handleClose} className={styles.closeBtn}>
            <X size={24} />
          </button>
        </div>

        {showSuccess && (
          <div className={styles.successNotification}>
            <CheckCircle size={20} />
            <span>{language === 'ru' ? 'Транспорт успешно обновлен!' : 'Vehicle updated successfully!'}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formGrid}>
            {/* Тип транспортного средства */}
            <div className={styles.formGroup}>
              <label className={styles.label}>
                {language === 'ru' ? 'Тип транспортного средства' : 'Vehicle Type'} *
              </label>
              <div className={styles.radioGroup}>
                <label className={styles.radioLabel}>
                  <input
                    type="radio"
                    name="vehicleType"
                    value="car"
                    checked={formData.vehicleType === 'car'}
                    onChange={(e) => handleInputChange('vehicleType', e.target.value)}
                  />
                  <span className={styles.radioText}>
                    {language === 'ru' ? 'Автомобиль' : 'Car'}
                  </span>
                </label>
                <label className={styles.radioLabel}>
                  <input
                    type="radio"
                    name="vehicleType"
                    value="scooter"
                    checked={formData.vehicleType === 'scooter'}
                    onChange={(e) => handleInputChange('vehicleType', e.target.value)}
                  />
                  <span className={styles.radioText}>
                    {language === 'ru' ? 'Скутер/Мотоцикл' : 'Scooter/Motorcycle'}
                  </span>
                </label>
              </div>
              {errors.vehicleType && <span className={styles.error}>{errors.vehicleType}</span>}
            </div>

            {/* Бренд */}
            <div className={styles.formGroup}>
              <label className={styles.label}>
                {language === 'ru' ? 'Бренд' : 'Brand'} *
              </label>
              <input
                type="text"
                value={formData.brand}
                onChange={(e) => handleInputChange('brand', e.target.value)}
                className={styles.input}
                placeholder={language === 'ru' ? 'Toyota' : 'Toyota'}
              />
              {errors.brand && <span className={styles.error}>{errors.brand}</span>}
            </div>

            {/* Модель */}
            <div className={styles.formGroup}>
              <label className={styles.label}>
                {language === 'ru' ? 'Модель' : 'Model'} *
              </label>
              <input
                type="text"
                value={formData.model}
                onChange={(e) => handleInputChange('model', e.target.value)}
                className={styles.input}
                placeholder={language === 'ru' ? 'Camry' : 'Camry'}
              />
              {errors.model && <span className={styles.error}>{errors.model}</span>}
            </div>

            {/* Год */}
            <div className={styles.formGroup}>
              <label className={styles.label}>
                {language === 'ru' ? 'Год' : 'Year'} *
              </label>
              <input
                type="number"
                value={formData.year}
                onChange={(e) => handleInputChange('year', e.target.value)}
                className={styles.input}
                placeholder="2020"
                min="2000"
                max="2030"
              />
              {errors.year && <span className={styles.error}>{errors.year}</span>}
            </div>

            {/* Цвет */}
            <div className={styles.formGroup}>
              <label className={styles.label}>
                {language === 'ru' ? 'Цвет' : 'Color'} *
              </label>
              <input
                type="text"
                value={formData.color}
                onChange={(e) => handleInputChange('color', e.target.value)}
                className={styles.input}
                placeholder={language === 'ru' ? 'Белый' : 'White'}
              />
              {errors.color && <span className={styles.error}>{errors.color}</span>}
            </div>

            {/* Номер ТС */}
            <div className={styles.formGroup}>
              <label className={styles.label}>
                {language === 'ru' ? 'Номер ТС' : 'Plate Number'} *
              </label>
              <input
                type="text"
                value={formData.plateNumber}
                onChange={(e) => handleInputChange('plateNumber', e.target.value)}
                className={styles.input}
                placeholder={language === 'ru' ? 'ABC-1234' : 'ABC-1234'}
              />
              {errors.plateNumber && <span className={styles.error}>{errors.plateNumber}</span>}
            </div>

            {/* Пробег */}
            <div className={styles.formGroup}>
              <label className={styles.label}>
                {language === 'ru' ? 'Пробег (км)' : 'Mileage (km)'} *
              </label>
              <input
                type="number"
                value={formData.mileage}
                onChange={(e) => handleInputChange('mileage', e.target.value)}
                className={styles.input}
                placeholder="50000"
                min="0"
              />
              {errors.mileage && <span className={styles.error}>{errors.mileage}</span>}
            </div>

            {/* Тип кузова */}
            <div className={styles.formGroup}>
              <label className={styles.label}>
                {language === 'ru' ? 'Тип кузова' : 'Body Type'} *
              </label>
              <div className={styles.bodyTypePicker} ref={bodyTypeRef}>
                <button
                  type="button"
                  onClick={() => setIsBodyTypeOpen(!isBodyTypeOpen)}
                  className={styles.bodyTypeButton}
                >
                  <span className={formData.bodyType ? styles.selectedText : styles.placeholderText}>
                    {getSelectedBodyTypeLabel()}
                  </span>
                  <ChevronDown strokeWidth={1.5} className={`${styles.chevronIcon} ${isBodyTypeOpen ? styles.chevronRotated : ''}`} />
                </button>

                {isBodyTypeOpen && (
                  <div className={styles.bodyTypeDropdown}>
                    {bodyTypes.map((type) => (
                      <button
                        type="button"
                        key={type.value}
                        onClick={() => {
                          handleInputChange('bodyType', type.value);
                          setIsBodyTypeOpen(false);
                        }}
                        className={`${styles.bodyTypeOption} ${formData.bodyType === type.value ? styles.bodyTypeOptionSelected : ''}`}
                      >
                        {type.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {errors.bodyType && <span className={styles.error}>{errors.bodyType}</span>}
            </div>

            {/* Объем двигателя */}
            <div className={styles.formGroup}>
              <label className={styles.label}>
                {language === 'ru' ? 'Объем двигателя (см³)' : 'Engine Volume (cm³)'} *
              </label>
              <input
                type="number"
                value={formData.engineVolume}
                onChange={(e) => handleInputChange('engineVolume', e.target.value)}
                className={styles.input}
                placeholder="2000"
                min="0"
              />
              {errors.engineVolume && <span className={styles.error}>{errors.engineVolume}</span>}
            </div>

            {/* Комментарий */}
            <div className={styles.formGroup}>
              <label className={styles.label}>
                {language === 'ru' ? 'Комментарий' : 'Comment'}
              </label>
              <textarea
                value={formData.comment}
                onChange={(e) => handleInputChange('comment', e.target.value)}
                className={styles.textarea}
                placeholder={language === 'ru' ? 'Укажите дополнительные данные которые могут быть важны для арендатора, например входит ли детское кресло, есть ли камера заднего вида, мультимедиа и т.д.' : 'Specify additional information that may be important for the renter, such as whether a child seat is included, rear view camera, multimedia, etc.'}
                rows="3"
              />
            </div>
          </div>

          {/* Загрузка документа */}
          <div className={styles.formGroup}>
            <label className={styles.label}>
              {language === 'ru' ? 'Документ' : 'Document'} *
              <span className={styles.labelNote}>
                {formData.vehicleType === 'car' 
                  ? (language === 'ru' ? ' (Blue Book)' : ' (Blue Book)')
                  : (language === 'ru' ? ' (Green Book)' : ' (Green Book)')
                }
              </span>
            </label>
            <div className={styles.fileUpload}>
              <input
                type="file"
                id="bookFile"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleBookFileChange}
                className={styles.fileInput}
              />
              <label htmlFor="bookFile" className={styles.fileLabel}>
                <FileText size={20} />
                <span>
                  {bookFile 
                    ? bookFile.name 
                    : (language === 'ru' ? 'Выберите файл' : 'Choose file')
                  }
                </span>
              </label>
            </div>
            {vehicle.bookUrl && (
              <div className={styles.uploadedFile}>
                <div className={styles.fileInfo}>
                  <FileText size={16} />
                  <span>{language === 'ru' ? 'Текущий документ' : 'Current document'}</span>
                </div>
                <a href={vehicle.bookUrl} target="_blank" rel="noopener noreferrer" className={styles.viewFileBtn}>
                  {language === 'ru' ? 'Просмотреть' : 'View'}
                </a>
              </div>
            )}
          </div>

          {/* Загрузка фотографий */}
          <div className={styles.formGroup} style={{marginTop:"1rem"}}>
            <label className={styles.label}>
              {language === 'ru' ? 'Фотографии транспорта' : 'Vehicle Photos'} *
              <span className={styles.labelNote}>
                {language === 'ru' ? ' (минимум 1, максимум 10)' : ' (minimum 1, maximum 10)'}
              </span>
            </label>
            <div className={styles.fileUpload}>
              <input
                type="file"
                id="vehicleImages"
                accept="image/*"
                multiple
                onChange={handleVehicleImagesChange}
                className={styles.fileInput}
              />
              <label htmlFor="vehicleImages" className={styles.fileLabel}>
                <ImageIcon size={20} />
                <span>
                  {language === 'ru' ? 'Выберите фотографии' : 'Choose photos'}
                </span>
              </label>
            </div>

            {/* Существующие фотографии */}
            {existingImages && existingImages.length > 0 && (
              <div className={styles.uploadedImages}>
                <h4 className={styles.imagesTitle}>
                  {language === 'ru' ? 'Текущие фотографии' : 'Current photos'}
                </h4>
                <div className={styles.imageGrid}>
                  {existingImages.map((url, index) => (
                    <div key={index} className={styles.imagePreview}>
                      <img src={url} alt={`Vehicle ${index + 1}`} className={styles.previewImage} />
                      <button
                        type="button"
                        onClick={() => removeExistingImage(index)}
                        className={styles.removeImageBtn}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Новые загруженные фотографии */}
            {vehicleImages.length > 0 && (
              <div className={styles.uploadedImages}>
                <h4 className={styles.imagesTitle}>
                  {language === 'ru' ? 'Новые фотографии' : 'New photos'}
                </h4>
                <div className={styles.imageGrid}>
                  {vehicleImages.map((file, index) => (
                    <div key={index} className={styles.imagePreview}>
                      <img src={URL.createObjectURL(file)} alt={`New ${index + 1}`} className={styles.previewImage} />
                      <button
                        type="button"
                        onClick={() => removeVehicleImage(index)}
                        className={styles.removeImageBtn}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Блок расценок */}
          <div className={styles.pricingSection}>
            <div className={styles.sectionHeader}>
              <h3 className={styles.sectionTitle}>
                <DollarSign size={20} />
                {language === 'ru' ? 'Редактировать расценки' : 'Edit Pricing'}
              </h3>
              <p className={styles.sectionDescription}>
                {language === 'ru' 
                  ? 'Редактируйте расценки на ближайший год, если цены на аренду изменяются в зависимости от сезона, разбейте год на периоды. Цены указываются в тайских батах.'
                  : 'Edit pricing for the next year. If rental prices change depending on the season, break the year into periods. Prices are in Thai Baht.'
                }
              </p>
            </div>

            {pricingPeriods.map((period, index) => (
              <div key={period.id} className={styles.pricingPeriod}>
                <div className={styles.periodHeader}>
                  <h4 className={styles.periodTitle}>
                    {language === 'ru' ? `Период ${index + 1}` : `Period ${index + 1}`}
                  </h4>
                  {pricingPeriods.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removePricingPeriod(period.id)}
                      className={styles.removePeriodBtn}
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>

                <div className={styles.periodGrid}>
                  {/* Дата начала */}
                  <div className={styles.formGroup}>
                    <label className={styles.label}>
                      {language === 'ru' ? 'Дата начала периода' : 'Period Start Date'} *
                    </label>
                    <DatePicker
                      selected={period.startDate}
                      onChange={(date) => updatePricingPeriod(period.id, 'startDate', date)}
                      placeholderText={language === 'ru' ? 'Выберите дату' : 'Select date'}
                      minDate={new Date()}
                      isStartDate={true}
                      otherDate={period.endDate}
                      disableValidation={true}
                    />
                    {errors[`pricingPeriod_${period.id}_startDate`] && (
                      <span className={styles.error}>{errors[`pricingPeriod_${period.id}_startDate`]}</span>
                    )}
                  </div>

                  {/* Дата окончания */}
                  <div className={styles.formGroup}>
                    <label className={styles.label}>
                      {language === 'ru' ? 'Дата окончания периода' : 'Period End Date'} *
                    </label>
                    <DatePicker
                      selected={period.endDate}
                      onChange={(date) => updatePricingPeriod(period.id, 'endDate', date)}
                      placeholderText={language === 'ru' ? 'Выберите дату' : 'Select date'}
                      minDate={period.startDate || new Date()}
                      isStartDate={false}
                      otherDate={period.startDate}
                      disableValidation={true}
                    />
                    {errors[`pricingPeriod_${period.id}_endDate`] && (
                      <span className={styles.error}>{errors[`pricingPeriod_${period.id}_endDate`]}</span>
                    )}
                  </div>

                  {/* Стоимость посуточно */}
                  <div className={styles.formGroup}>
                    <label className={styles.label}>
                      {language === 'ru' ? 'Стоимость посуточно' : 'Daily Price'} *
                    </label>
                    <div className={styles.priceInput}>
                      <input
                        type="number"
                        value={period.dailyPrice}
                        onChange={(e) => updatePricingPeriod(period.id, 'dailyPrice', e.target.value)}
                        className={styles.input}
                        placeholder="500"
                        min="0"
                      />
                      <span className={styles.currency}>฿</span>
                    </div>
                    {errors[`pricingPeriod_${period.id}_dailyPrice`] && (
                      <span className={styles.error}>{errors[`pricingPeriod_${period.id}_dailyPrice`]}</span>
                    )}
                  </div>

                  {/* Стоимость за неделю */}
                  <div className={styles.formGroup}>
                    <label className={styles.label}>
                      {language === 'ru' ? 'Стоимость за неделю' : 'Weekly Price'} *
                    </label>
                    <div className={styles.priceInput}>
                      <input
                        type="number"
                        value={period.weeklyPrice}
                        onChange={(e) => updatePricingPeriod(period.id, 'weeklyPrice', e.target.value)}
                        className={styles.input}
                        placeholder="3000"
                        min="0"
                      />
                      <span className={styles.currency}>฿</span>
                    </div>
                    {errors[`pricingPeriod_${period.id}_weeklyPrice`] && (
                      <span className={styles.error}>{errors[`pricingPeriod_${period.id}_weeklyPrice`]}</span>
                    )}
                  </div>

                  {/* Стоимость за 2 недели */}
                  <div className={styles.formGroup}>
                    <label className={styles.label}>
                      {language === 'ru' ? 'Стоимость за 2 недели' : 'Two Weeks Price'} *
                    </label>
                    <div className={styles.priceInput}>
                      <input
                        type="number"
                        value={period.twoWeeksPrice}
                        onChange={(e) => updatePricingPeriod(period.id, 'twoWeeksPrice', e.target.value)}
                        className={styles.input}
                        placeholder="5500"
                        min="0"
                      />
                      <span className={styles.currency}>฿</span>
                    </div>
                    {errors[`pricingPeriod_${period.id}_twoWeeksPrice`] && (
                      <span className={styles.error}>{errors[`pricingPeriod_${period.id}_twoWeeksPrice`]}</span>
                    )}
                  </div>

                  {/* Стоимость за месяц */}
                  <div className={styles.formGroup}>
                    <label className={styles.label}>
                      {language === 'ru' ? 'Стоимость за 1 месяц' : 'Monthly Price'} *
                    </label>
                    <div className={styles.priceInput}>
                      <input
                        type="number"
                        value={period.monthlyPrice}
                        onChange={(e) => updatePricingPeriod(period.id, 'monthlyPrice', e.target.value)}
                        className={styles.input}
                        placeholder="10000"
                        min="0"
                      />
                      <span className={styles.currency}>฿</span>
                    </div>
                    {errors[`pricingPeriod_${period.id}_monthlyPrice`] && (
                      <span className={styles.error}>{errors[`pricingPeriod_${period.id}_monthlyPrice`]}</span>
                    )}
                  </div>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={addPricingPeriod}
              className={styles.addPeriodBtn}
            >
              <Plus size={16} />
              {language === 'ru' ? 'Добавить период' : 'Add Period'}
            </button>
            
            {errors.pricingPeriods && (
              <div className={styles.pricingError}>
                <span className={styles.error}>{errors.pricingPeriods}</span>
              </div>
            )}
          </div>

          <div className={styles.actions}>
            <button type="button" onClick={handleClose} className={styles.cancelBtn}>
              {language === 'ru' ? 'Отмена' : 'Cancel'}
            </button>
            <button 
              type="button" 
              onClick={() => setShowDeleteConfirm(true)} 
              className={styles.deleteBtn}
              disabled={loading}
            >
              {language === 'ru' ? 'Удалить транспорт' : 'Delete Vehicle'}
            </button>
            <button type="submit" className={styles.submitBtn} disabled={loading}>
              {loading 
                ? (language === 'ru' ? 'Сохранение...' : 'Saving...') 
                : (language === 'ru' ? 'Сохранить изменения' : 'Save Changes')
              }
            </button>
          </div>
        </form>
      </div>

      {/* Модальное окно подтверждения удаления */}
      {showDeleteConfirm && (
        <div className={styles.deleteConfirmOverlay}>
          <div className={styles.deleteConfirmModal}>
            <h3 className={styles.deleteConfirmTitle}>
              {language === 'ru' ? 'Подтвердите удаление' : 'Confirm Deletion'}
            </h3>
            <p className={styles.deleteConfirmText}>
              {language === 'ru' 
                ? 'Вы уверены, что хотите удалить этот транспорт? Это действие нельзя отменить.' 
                : 'Are you sure you want to delete this vehicle? This action cannot be undone.'
              }
            </p>
            <div className={styles.deleteConfirmActions}>
              <button 
                type="button" 
                onClick={() => setShowDeleteConfirm(false)} 
                className={styles.cancelBtn}
                disabled={loading}
              >
                {language === 'ru' ? 'Отмена' : 'Cancel'}
              </button>
              <button 
                type="button" 
                onClick={handleDeleteVehicle} 
                className={styles.confirmDeleteBtn}
                disabled={loading}
              >
                {loading 
                  ? (language === 'ru' ? 'Удаление...' : 'Deleting...') 
                  : (language === 'ru' ? 'Удалить' : 'Delete')
                }
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EditVehicleModal;
