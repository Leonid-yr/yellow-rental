'use client';

import { useState, useRef, useEffect } from 'react';
import { Globe, ChevronDown, Check } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { getTranslation } from '../locales/translations';
import styles from './LanguageSwitcher.module.css';

const LanguageSwitcher = ({ onLanguageChange }) => {
  const { language, changeLanguage } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const languages = [
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'ru', name: 'Русский', flag: '🇷🇺' }
  ];

  const currentLanguage = languages.find(lang => lang.code === language);

  const handleLanguageChange = (langCode) => {
    changeLanguage(langCode);
    setIsOpen(false);
    // Вызываем callback для закрытия мобильного меню
    if (onLanguageChange) {
      onLanguageChange();
    }
  };

  return (
    <div className={styles.container} ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={styles.triggerButton}
        aria-label="Switch language"
      >
        <Globe className={styles.globeIcon} />
        <span className={styles.languageCode}>
          {currentLanguage?.flag} {currentLanguage?.code.toUpperCase()}
        </span>
        <ChevronDown className={`${styles.chevronIcon} ${isOpen ? styles.chevronRotated : ''}`} />
      </button>

      {isOpen && (
        <div className={styles.dropdown}>
          <div className={styles.dropdownContent}>
            {languages.map((lang) => (
              <button
                key={lang.code}
                onClick={() => handleLanguageChange(lang.code)}
                className={`${styles.languageOption} ${language === lang.code ? styles.languageOptionActive : ''}`}
              >
                <div className={styles.languageInfo}>
                  <span className={styles.flag}>{lang.flag}</span>
                  <span className={styles.languageName}>{lang.name}</span>
                </div>
                {language === lang.code && (
                  <Check className={styles.checkIcon} />
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default LanguageSwitcher;