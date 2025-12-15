'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { signOut } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { useLanguage } from '../contexts/LanguageContext';
import { api } from '../utils/api';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from '../lib/firebase';
import TermsOfServiceModal from './TermsOfServiceModal';
import styles from './OwnerProfileForm.module.css';
import { 
  User, 
  Calendar, 
  Phone, 
  MessageCircle, 
  Camera, 
  X, 
  Check,
  AlertCircle,
  Upload,
  Trash2,
  LogOut
} from 'lucide-react';

const OwnerProfileForm = ({ uid, email, onSubmitSuccess }) => {
  const router = useRouter();
  const { language } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    lastName: '',
    firstName: '',
    birthDate: '',
    whatsappPhone: '',
    telegram: '',
    passportPhoto: null,
    passportPhotoUrls: []
  });

  const [passportFile, setPassportFile] = useState(null);
  const [uploadingPassport, setUploadingPassport] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);

  useEffect(() => {
    // Получаем язык браузера
    const browserLanguage = navigator.language || navigator.languages[0] || 'ru';
    console.log('Browser language:', browserLanguage);
  }, []);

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

    // Проверяем, что хотя бы один контакт заполнен
    const hasWhatsApp = formData.whatsappPhone.trim();
    const hasTelegram = formData.telegram.trim();
    
    if (!hasWhatsApp && !hasTelegram) {
      newErrors.contact = language === 'ru' 
        ? 'Необходимо указать WhatsApp или Telegram' 
        : 'WhatsApp or Telegram is required';
    }

    if (!passportFile && formData.passportPhotoUrls.length === 0) {
      newErrors.passportPhoto = language === 'ru' 
        ? 'Необходимо загрузить фото паспорта' 
        : 'Passport photo is required';
    }

    if (!termsAccepted) {
      newErrors.terms = language === 'ru' 
        ? 'Необходимо согласиться с условиями сервиса' 
        : 'You must agree to the terms of service';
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
    
    // Очищаем ошибку для этого поля
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handlePassportUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Проверяем тип файла
    if (!file.type.startsWith('image/')) {
      setErrors(prev => ({
        ...prev,
        passportPhoto: language === 'ru' ? 'Выберите изображение' : 'Select an image file'
      }));
      return;
    }

    // Проверяем размер файла (максимум 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setErrors(prev => ({
        ...prev,
        passportPhoto: language === 'ru' ? 'Размер файла не должен превышать 5MB' : 'File size should not exceed 5MB'
      }));
      return;
    }

    setPassportFile(file);
    setUploadingPassport(true);

    try {
      // Загружаем файл в Firebase Storage
      const fileName = `passport_${uid}_${Date.now()}.${file.name.split('.').pop()}`;
      const storageRef = ref(storage, `Owners/${fileName}`);
      
      await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(storageRef);
      
      setFormData(prev => ({
        ...prev,
        passportPhotoUrls: [downloadURL]
      }));

      // Очищаем ошибку
      setErrors(prev => ({
        ...prev,
        passportPhoto: ''
      }));

    } catch (error) {
      console.error('Error uploading passport photo:', error);
      
      // Определяем более конкретное сообщение об ошибке
      let errorMessage = language === 'ru' ? 'Ошибка загрузки фото' : 'Error uploading photo';
      
      if (error.code === 'storage/no-default-bucket') {
        errorMessage = language === 'ru' 
          ? 'Ошибка конфигурации Firebase Storage. Обратитесь к администратору.' 
          : 'Firebase Storage configuration error. Please contact administrator.';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      setErrors(prev => ({
        ...prev,
        passportPhoto: errorMessage
      }));
    } finally {
      setUploadingPassport(false);
    }
  };

  const handleRemovePassport = async () => {
    if (formData.passportPhotoUrls.length > 0) {
      try {
        // Удаляем файл из Firebase Storage
        const photoRef = ref(storage, formData.passportPhotoUrls[0]);
        await deleteObject(photoRef);
      } catch (error) {
        console.error('Error deleting passport photo:', error);
      }
    }

    setFormData(prev => ({
      ...prev,
      passportPhotoUrls: []
    }));
    setPassportFile(null);
  };

  const handleLogout = async () => {
    // Устанавливаем флаг, чтобы не было редиректа на /partners
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('noRedirect', 'true');
    }
    await signOut(auth);
    if (typeof window !== 'undefined') {
      router.replace('/');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    setLoading(true);
    try {
      const browserLanguage = navigator.language || navigator.languages[0] || 'ru';
      
      const ownerData = {
        uid,
        email,
        language: browserLanguage,
        ...formData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const response = await api.createOwnerProfile(ownerData);

      if (response.success) {
        // Отправляем уведомление в Telegram
        try {
          await api.sendOwnerTelegramMessage(ownerData);
          console.log('Owner notification sent to Telegram successfully');
        } catch (telegramError) {
          console.error('Error sending owner Telegram notification:', telegramError);
          // Не прерываем процесс из-за ошибки Telegram
        }

        setShowSuccess(true);
        setTimeout(() => {
          onSubmitSuccess();
        }, 2000);
      } else {
        setErrors({ submit: response.error || (language === 'ru' ? 'Ошибка сохранения' : 'Save error') });
      }
    } catch (error) {
      console.error('Error saving owner profile:', error);
      setErrors({ submit: language === 'ru' ? 'Ошибка сети' : 'Network error' });
    } finally {
      setLoading(false);
    }
  };

  if (showSuccess) {
    return (
    <div className={styles.greatContainer}>
      <div className={styles.successContainer}>
        <div className={styles.successContent}>
          <div className={styles.successIcon}>
            <Check size={48} />
          </div>
          <h2 className={styles.successTitle}>
            {language === 'ru' ? 'Данные успешно сохранены!' : 'Data saved successfully!'}
          </h2>
          <p className={styles.successMessage}>
            {language === 'ru' 
              ? 'Ваша анкета владельца транспорта была успешно загружена. Теперь вы можете пользоваться личным кабинетом.'
              : 'Your vehicle owner profile has been successfully uploaded. You can now use your dashboard.'
            }
          </p>
        </div>
      </div>
      </div>
    );
  }

  return (
    <>
      <div className={styles.greatContainer}>
        <div className={styles.container}>
          <div className={styles.header}>
            <div className={styles.headerContent}>
              <div>
                <h1 className={styles.title}>
                  {language === 'ru' ? 'Анкета владельца транспорта' : 'Vehicle Owner Profile'}
                </h1>
                <p className={styles.subtitle}>
                  {language === 'ru' 
                    ? 'Заполните анкету для регистрации в качестве владельца транспорта'
                    : 'Fill out the profile to register as a vehicle owner'
                  }
                </p>
              </div>
              <button onClick={handleLogout} className={styles.logoutBtn}>
                <LogOut size={18} />
                {language === 'ru' ? 'Выйти' : 'Log out'}
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className={styles.form}>
        {/* Личные данные */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>
            {language === 'ru' ? 'Личные данные' : 'Personal Information'}
          </h3>
          
          <div className={styles.row}>
            <div className={styles.inputGroup}>
              <label className={styles.label}>
                <User size={16} className={styles.labelIcon} />
                {language === 'ru' ? 'Фамилия *' : 'Last Name *'}
              </label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleInputChange}
                className={`${styles.input} ${errors.lastName ? styles.inputError : ''}`}
                placeholder={language === 'ru' ? 'Введите фамилию' : 'Enter last name'}
              />
              {errors.lastName && (
                <span className={styles.errorText}>{errors.lastName}</span>
              )}
            </div>

            <div className={styles.inputGroup}>
              <label className={styles.label}>
                <User size={16} className={styles.labelIcon} />
                {language === 'ru' ? 'Имя *' : 'First Name *'}
              </label>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleInputChange}
                className={`${styles.input} ${errors.firstName ? styles.inputError : ''}`}
                placeholder={language === 'ru' ? 'Введите имя' : 'Enter first name'}
              />
              {errors.firstName && (
                <span className={styles.errorText}>{errors.firstName}</span>
              )}
            </div>
          </div>

          <div className={styles.inputGroup}>
            <label className={styles.label}>
              <Calendar size={16} className={styles.labelIcon} />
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

        {/* Контактная информация */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>
            {language === 'ru' ? 'Контактная информация' : 'Contact Information'}
          </h3>
          <p className={styles.sectionNote}>
            {language === 'ru' 
              ? 'Укажите хотя бы один способ связи (WhatsApp или Telegram)'
              : 'Provide at least one contact method (WhatsApp or Telegram)'
            }
          </p>

          <div className={styles.row}>
            <div className={styles.inputGroup}>
              <label className={styles.label}>
                <MessageCircle size={16} className={styles.labelIcon} />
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
                <MessageCircle size={16} className={styles.labelIcon} />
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

        {/* Документы */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>
            {language === 'ru' ? 'Документы' : 'Documents'}
          </h3>

          <div className={styles.inputGroup}>
            <label className={styles.label}>
              <Camera size={16} className={styles.labelIcon} />
              {language === 'ru' ? 'Копия заграничного паспорта *' : 'Passport Copy *'}
            </label>
            
            {formData.passportPhotoUrls.length > 0 ? (
              <div className={styles.photoPreview}>
                <img 
                  src={formData.passportPhotoUrls[0]} 
                  alt="Passport" 
                  className={styles.photoImage}
                />
                <button
                  type="button"
                  onClick={handleRemovePassport}
                  className={styles.removePhotoBtn}
                >
                  <Trash2 size={16} />
                  {language === 'ru' ? 'Удалить' : 'Remove'}
                </button>
              </div>
            ) : (
              <div className={styles.uploadArea}>
                <input
                  type="file"
                  id="passport-upload"
                  accept="image/*"
                  onChange={handlePassportUpload}
                  className={styles.fileInput}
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
                      <span>{language === 'ru' ? 'Загрузить фото паспорта' : 'Upload passport photo'}</span>
                    </div>
                  )}
                </label>
              </div>
            )}

            {errors.passportPhoto && (
              <span className={styles.errorText}>{errors.passportPhoto}</span>
            )}
          </div>
        </div>

        {/* Согласие с условиями */}
        <div className={styles.section}>
          <div className={styles.termsSection}>
            <label className={styles.termsLabel}>
              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={(e) => {
                  setTermsAccepted(e.target.checked);
                  if (errors.terms) {
                    setErrors(prev => ({
                      ...prev,
                      terms: ''
                    }));
                  }
                }}
                className={styles.termsCheckbox}
              />
              <span className={styles.termsText}>
                {language === 'ru' 
                  ? 'Я согласен с ' 
                  : 'I agree to the '
                }
                <button
                  type="button"
                  onClick={() => setShowTermsModal(true)}
                  className={styles.termsLink}
                >
                  {language === 'ru' ? 'условиями сервиса' : 'terms of service'}
                </button>
              </span>
            </label>
            {errors.terms && (
              <span className={styles.errorText}>{errors.terms}</span>
            )}
          </div>
        </div>

        {/* Ошибки */}
        {errors.submit && (
          <div className={styles.errorAlert}>
            <AlertCircle size={16} />
            {errors.submit}
          </div>
        )}

        {/* Кнопка отправки */}
        <div className={styles.submitSection}>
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
              language === 'ru' ? 'Сохранить анкету' : 'Save Profile'
            )}
          </button>
          </div>
        </form>
      </div>
    </div>

    <TermsOfServiceModal
      isOpen={showTermsModal}
      onClose={() => setShowTermsModal(false)}
    />
  </>
);
};

export default OwnerProfileForm;
