'use client';

import { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import styles from './AgentProfileForm.module.css';

const AgentProfileForm = ({ uid, email, onSubmitSuccess }) => {
  const { language } = useLanguage();
  const [formData, setFormData] = useState({
    fullName: '',
    telegramPhone: '',
    whatsappPhone: '',
    paymentMethod: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const paymentRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (paymentRef.current && !paymentRef.current.contains(event.target)) {
        setIsPaymentOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const paymentMethods = [
    { 
      value: 'thai-bank', 
      label: language === 'ru' ? 'На карту тайского банка в батах' : 'Thai bank card in THB' 
    },
    { 
      value: 'cash-thb', 
      label: language === 'ru' ? 'Наличными тайскими батами' : 'Cash in Thai Baht' 
    },
    { 
      value: 'rub-card', 
      label: language === 'ru' ? 'Рублями на карту' : 'Rubles to card' 
    },
    { 
      value: 'crypto-usdt', 
      label: language === 'ru' ? 'Криптовалютой (USDT)' : 'Cryptocurrency (USDT)' 
    }
  ];

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = language === 'ru' ? 'Введите фамилию и имя' : 'Enter full name';
    }

    if (!formData.telegramPhone && !formData.whatsappPhone) {
      newErrors.contact = language === 'ru' 
        ? 'Укажите хотя бы один номер телефона' 
        : 'Provide at least one phone number';
    }

    if (!formData.paymentMethod) {
      newErrors.paymentMethod = language === 'ru' ? 'Выберите способ выплаты' : 'Select payment method';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validate()) return;

    setLoading(true);
    try {
      const response = await fetch('/api/agent/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          uid,
          email,
          language,
          ...formData
        })
      });

      const data = await response.json();

      if (data.success) {
        setShowSuccess(true);
        setTimeout(() => {
          onSubmitSuccess();
        }, 2000);
      } else {
        setErrors({ submit: data.error || (language === 'ru' ? 'Ошибка сохранения' : 'Save error') });
      }
    } catch (error) {
      setErrors({ submit: language === 'ru' ? 'Ошибка сети' : 'Network error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {showSuccess && (
        <div className={styles.successModal}>
          <div className={styles.successModalContent}>
            <div className={styles.successIcon}>✓</div>
            <h3 className={styles.successTitle}>
              {language === 'ru' ? 'Данные успешно сохранены!' : 'Data saved successfully!'}
            </h3>
            <p className={styles.successText}>
              {language === 'ru' 
                ? 'Ваш профиль агента создан. Реферальные ссылки теперь доступны для использования.' 
                : 'Your agent profile has been created. Referral links are now available.'}
            </p>
          </div>
        </div>
      )}

      <div className={styles.formCard}>
        <div className={styles.formHeader}>
          <h3 className={styles.formTitle}>
            {language === 'ru' ? 'Заполните данные агента' : 'Complete agent profile'}
          </h3>
          <p className={styles.formSubtitle}>
            {language === 'ru' 
              ? 'Для получения реферальных ссылок необходимо заполнить данные агента' 
              : 'Complete your profile to get referral links'}
          </p>
        </div>

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.formGroup}>
          <label className={styles.label}>
            {language === 'ru' ? 'Фамилия Имя' : 'Full Name'}
            <span className={styles.required}>*</span>
          </label>
          <input
            type="text"
            className={styles.input}
            value={formData.fullName}
            onChange={(e) => handleChange('fullName', e.target.value)}
            placeholder={language === 'ru' ? 'Иванов Иван' : 'John Doe'}
          />
          {errors.fullName && <div className={styles.error}>{errors.fullName}</div>}
        </div>

        <div className={styles.contactsSection}>
          <p className={styles.contactsLabel}>
            {language === 'ru' ? 'Контактный номер' : 'Contact number'}
            <span className={styles.required}>*</span>
            <span className={styles.hint}>
              {language === 'ru' ? ' (укажите хотя бы один)' : ' (at least one required)'}
            </span>
          </p>
          
          <div className={styles.formGroup}>
            <label className={styles.label}>
              {language === 'ru' ? 'Telegram' : 'Telegram'}
            </label>
            <input
              type="text"
              className={styles.input}
              value={formData.telegramPhone}
              onChange={(e) => handleChange('telegramPhone', e.target.value)}
              placeholder={language === 'ru' ? '@username или номер телефона' : '@username or phone number'}
            />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>
              {language === 'ru' ? 'Телефон WhatsApp' : 'WhatsApp Phone'}
            </label>
            <input
              type="tel"
              className={styles.input}
              value={formData.whatsappPhone}
              onChange={(e) => handleChange('whatsappPhone', e.target.value)}
              placeholder="+66 XX XXX XXXX"
            />
          </div>

          {errors.contact && <div className={styles.error}>{errors.contact}</div>}
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>
            {language === 'ru' ? 'Предпочитаемый способ выплаты' : 'Preferred payment method'}
            <span className={styles.required}>*</span>
          </label>
          <div className={styles.customSelect} ref={paymentRef}>
            <button
              type="button"
              onClick={() => setIsPaymentOpen(!isPaymentOpen)}
              className={styles.selectButton}
            >
              <span className={formData.paymentMethod ? styles.selectedText : styles.placeholderText}>
                {formData.paymentMethod 
                  ? paymentMethods.find(m => m.value === formData.paymentMethod)?.label 
                  : (language === 'ru' ? 'Выберите способ' : 'Select method')}
              </span>
              <ChevronDown className={`${styles.chevronIcon} ${isPaymentOpen ? styles.chevronRotated : ''}`} />
            </button>

            {isPaymentOpen && (
              <div className={styles.dropdown}>
                {paymentMethods.map(method => (
                  <button
                    type="button"
                    key={method.value}
                    onClick={() => {
                      handleChange('paymentMethod', method.value);
                      setIsPaymentOpen(false);
                    }}
                    className={`${styles.option} ${formData.paymentMethod === method.value ? styles.optionSelected : ''}`}
                  >
                    {method.label}
                  </button>
                ))}
              </div>
            )}
          </div>
          {errors.paymentMethod && <div className={styles.error}>{errors.paymentMethod}</div>}
        </div>

        {errors.submit && <div className={styles.error}>{errors.submit}</div>}

        <button type="submit" className={styles.submitBtn} disabled={loading}>
          {loading 
            ? (language === 'ru' ? 'Сохранение...' : 'Saving...') 
            : (language === 'ru' ? 'Сохранить' : 'Save')}
        </button>
      </form>
      </div>
    </>
  );
};

export default AgentProfileForm;

