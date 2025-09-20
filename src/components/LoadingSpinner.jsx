'use client';

import { useLanguage } from '../contexts/LanguageContext';
import styles from './LoadingSpinner.module.css';

const LoadingSpinner = ({ message = null }) => {
  const { language } = useLanguage();

  const defaultMessage = language === 'ru' 
    ? 'Загрузка...' 
    : 'Loading...';

  const displayMessage = message || defaultMessage;

  return (
    <div className={styles.loadingOverlay}>
      <div className={styles.loadingContainer}>
        {/* Анимированный логотип */}
        <div className={styles.logoContainer}>
          <div className={styles.logoSpinner}>
            <div className={styles.logoCircle}>
              <div className={styles.logoInner}>
                <img 
                  src="/logo_yr.png" 
                  alt="Yellow Rental Logo" 
                  className={styles.logoImage}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Анимированный текст */}
        <div className={styles.textContainer}>
          <h2 className={styles.loadingTitle}>
            {language === 'ru' ? 'Yellow Rental' : 'Yellow Rental'}
          </h2>
          <p className={styles.loadingMessage}>
            {displayMessage}
          </p>
        </div>

        {/* Анимированные точки */}
        <div className={styles.dotsContainer}>
          <div className={styles.dot}></div>
          <div className={styles.dot}></div>
          <div className={styles.dot}></div>
        </div>

        {/* Прогресс бар */}
        <div className={styles.progressContainer}>
          <div className={styles.progressBar}>
            <div className={styles.progressFill}></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoadingSpinner;
