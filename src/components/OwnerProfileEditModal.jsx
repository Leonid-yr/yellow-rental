'use client';

import { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { api } from '../utils/api';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '../lib/firebase';
import { useScrollLock } from '../hooks/useScrollLock';
import styles from './OwnerProfileEditModal.module.css';
import { 
  User, 
  Calendar, 
  MessageCircle, 
  Camera, 
  X, 
  AlertCircle,
  Upload
} from 'lucide-react';

const OwnerProfileEditModal = ({ isOpen, onClose, ownerData, onSuccess }) => {
  const { language } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    lastName: '',
    firstName: '',
    birthDate: '',
    whatsappPhone: '',
    telegram: '',
    passportPhotoUrls: []
  });

  const [uploadingPassport, setUploadingPassport] = useState(false);

  useEffect(() => {
    if (ownerData) {
      // Преобразуем passportPhotoUrl в массив, если есть
      let passportPhotos = [];
      if (ownerData.passportPhotoUrl) {
        passportPhotos = [ownerData.passportPhotoUrl];
      } else if (ownerData.passportPhotoUrls && Array.isArray(ownerData.passportPhotoUrls)) {
        passportPhotos = ownerData.passportPhotoUrls;
      }
      
      setFormData({
        lastName: ownerData.lastName || '',
        firstName: ownerData.firstName || '',
        birthDate: ownerData.birthDate || '',
        whatsappPhone: ownerData.whatsappPhone || '',
        telegram: ownerData.telegram || '',
        passportPhotoUrls: passportPhotos
      });
    }
  }, [ownerData]);

  // Запрещаем скроллинг при открытии модального окна
  useScrollLock(isOpen);

  if (!isOpen) return null;

  const validate = () => {
    const newErrors = {};

    if (!formData.lastName.trim()) {
      newErrors.lastName = language === 'ru' ? 'Фамилия обязательна' : 'Last name is required';
    }

    if (!formData.firstName.trim()) {
      newErrors.firstName = language === 'ru' ? 'Имя обязательно' : 'First name is required';
    }

    if (!formData.birthDate) {
      newErrors.birthDate = language === 'ru' ? 'Дата рождения обязательна' : 'Birth date is required';
    }

    const hasWhatsApp = formData.whatsappPhone.trim();
    const hasTelegram = formData.telegram.trim();
    
    if (!hasWhatsApp && !hasTelegram) {
      newErrors.contact = language === 'ru' 
        ? 'Необходимо указать WhatsApp или Telegram' 
        : 'WhatsApp or Telegram is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handlePassportUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploadingPassport(true);

    try {
      const uploadedUrls = [];

      for (const file of files) {
        if (!file.type.startsWith('image/')) {
          setErrors(prev => ({
            ...prev,
            passportPhoto: language === 'ru' ? 'Выберите изображение' : 'Select an image file'
          }));
          continue;
        }

        if (file.size > 5 * 1024 * 1024) {
          setErrors(prev => ({
            ...prev,
            passportPhoto: language === 'ru' ? 'Размер файла не должен превышать 5MB' : 'File size should not exceed 5MB'
          }));
          continue;
        }

        const fileName = `passport_${ownerData.uid}_${Date.now()}_${Math.random().toString(36).substring(7)}.${file.name.split('.').pop()}`;
        const storageRef = ref(storage, `Owners/${fileName}`);
        
        await uploadBytes(storageRef, file);
        const downloadURL = await getDownloadURL(storageRef);
        uploadedUrls.push(downloadURL);
      }

      if (uploadedUrls.length > 0) {
        setFormData(prev => ({
          ...prev,
          passportPhotoUrls: [...prev.passportPhotoUrls, ...uploadedUrls]
        }));

        setErrors(prev => ({
          ...prev,
          passportPhoto: ''
        }));
      }

    } catch (error) {
      console.error('Error uploading passport photos:', error);
      setErrors(prev => ({
        ...prev,
        passportPhoto: language === 'ru' ? 'Ошибка загрузки фото' : 'Error uploading photo'
      }));
    } finally {
      setUploadingPassport(false);
      // Очищаем input
      e.target.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    setLoading(true);
    try {
      const updateData = {
        ...formData,
        updatedAt: new Date().toISOString()
      };

      const response = await api.updateOwnerProfile(ownerData.uid, updateData);

      if (response.success) {
        onSuccess && onSuccess();
        onClose();
      } else {
        setErrors({ submit: response.error || (language === 'ru' ? 'Ошибка обновления' : 'Update error') });
      }
    } catch (error) {
      console.error('Error updating owner profile:', error);
      setErrors({ submit: language === 'ru' ? 'Ошибка сети' : 'Network error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.backdrop}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.header}>
          <h2 className={styles.title}>
            {language === 'ru' ? 'Редактировать профиль' : 'Edit Profile'}
          </h2>
          <button onClick={onClose} className={styles.closeBtn}>
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.content}>
            {/* Personal Info */}
            <div className={styles.section}>
              <h3 className={styles.sectionTitle}>
                {language === 'ru' ? 'Личные данные' : 'Personal Information'}
              </h3>
              
              <div className={styles.row} style={{marginBottom: '1rem'}}>
                <div className={styles.inputGroup}>
                  <label className={styles.label}>
                    <User size={16} />
                    {language === 'ru' ? 'Фамилия *' : 'Last Name *'}
                  </label>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    className={`${styles.input} ${errors.lastName ? styles.inputError : ''}`}
                  />
                  {errors.lastName && (
                    <span className={styles.errorText}>{errors.lastName}</span>
                  )}
                </div>

                <div className={styles.inputGroup}>
                  <label className={styles.label}>
                    <User size={16} />
                    {language === 'ru' ? 'Имя *' : 'First Name *'}
                  </label>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    className={`${styles.input} ${errors.firstName ? styles.inputError : ''}`}
                  />
                  {errors.firstName && (
                    <span className={styles.errorText}>{errors.firstName}</span>
                  )}
                </div>
              </div>

              <div className={styles.inputGroup}>
                <label className={styles.label}>
                  <Calendar size={16} />
                  {language === 'ru' ? 'Дата рождения *' : 'Birth Date *'}
                </label>
                <input
                  type="date"
                  name="birthDate"
                  value={formData.birthDate}
                  onChange={handleInputChange}
                  className={`${styles.input} ${errors.birthDate ? styles.inputError : ''}`}
                />
                {errors.birthDate && (
                  <span className={styles.errorText}>{errors.birthDate}</span>
                )}
              </div>
            </div>

            {/* Contact Info */}
            <div className={styles.section}>
              <h3 className={styles.sectionTitle}>
                {language === 'ru' ? 'Контактная информация' : 'Contact Information'}
              </h3>

              <div className={styles.row}>
                <div className={styles.inputGroup}>
                  <label className={styles.label}>
                    <MessageCircle size={16} />
                    WhatsApp
                  </label>
                  <input
                    type="tel"
                    name="whatsappPhone"
                    value={formData.whatsappPhone}
                    onChange={handleInputChange}
                    className={styles.input}
                    placeholder={language === 'ru' ? '+66 XX XXX XXXX' : '+66 XX XXX XXXX'}
                  />
                </div>

                <div className={styles.inputGroup}>
                  <label className={styles.label}>
                    <MessageCircle size={16} />
                    Telegram
                  </label>
                  <input
                    type="text"
                    name="telegram"
                    value={formData.telegram}
                    onChange={handleInputChange}
                    className={styles.input}
                    placeholder={language === 'ru' ? '+66 XX XXX XXXX или @username' : '+66 XX XXX XXXX or @username'}
                  />
                </div>
              </div>

              {errors.contact && (
                <span className={styles.errorText}>{errors.contact}</span>
              )}
            </div>

            {/* Documents */}
            <div className={styles.section}>
              <h3 className={styles.sectionTitle}>
                {language === 'ru' ? 'Документы' : 'Documents'}
              </h3>

              <div className={styles.inputGroup}>
                <label className={styles.label}>
                  <Camera size={16} />
                  {language === 'ru' ? 'Копия заграничного паспорта' : 'Passport Copy'}
                </label>
                
                {/* Отображение загруженных фотографий */}
                {formData.passportPhotoUrls.length > 0 && (
                  <div className={styles.photosGrid}>
                    {formData.passportPhotoUrls.map((url, index) => (
                      <div key={index} className={styles.photoPreview}>
                        <img 
                          src={url} 
                          alt={`Passport ${index + 1}`} 
                          className={styles.photoImage}
                        />
                      </div>
                    ))}
                  </div>
                )}
                
                {/* Кнопка загрузки дополнительных фото */}
                <div className={styles.uploadArea}>
                  <input
                    type="file"
                    id="passport-upload"
                    accept="image/*"
                    onChange={handlePassportUpload}
                    className={styles.fileInput}
                    multiple
                  />
                  <label htmlFor="passport-upload" className={styles.uploadLabel}>
                    {uploadingPassport ? (
                      <div className={styles.uploading}>
                        <div className={styles.spinner} />
                        {language === 'ru' ? 'Загрузка...' : 'Uploading...'}
                      </div>
                    ) : (
                      <div className={styles.uploadContent}>
                        <Upload size={24} />
                        <span>
                          {formData.passportPhotoUrls.length > 0
                            ? (language === 'ru' ? 'Добавить еще фото' : 'Add more photos')
                            : (language === 'ru' ? 'Загрузить фото паспорта' : 'Upload passport photo')
                          }
                        </span>
                      </div>
                    )}
                  </label>
                </div>

                {errors.passportPhoto && (
                  <span className={styles.errorText}>{errors.passportPhoto}</span>
                )}
              </div>
            </div>

            {errors.submit && (
              <div className={styles.errorAlert}>
                <AlertCircle size={16} />
                {errors.submit}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className={styles.footer}>
            <button
              type="button"
              onClick={onClose}
              className={styles.cancelBtn}
              disabled={loading}
            >
              {language === 'ru' ? 'Отмена' : 'Cancel'}
            </button>
            <button
              type="submit"
              disabled={loading}
              className={styles.submitBtn}
            >
              {loading ? (
                <div className={styles.loading}>
                  <div className={styles.spinner} />
                  {language === 'ru' ? 'Сохранение...' : 'Saving...'}
                </div>
              ) : (
                language === 'ru' ? 'Сохранить изменения' : 'Save Changes'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OwnerProfileEditModal;
