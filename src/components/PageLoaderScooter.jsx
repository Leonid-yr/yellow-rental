'use client';

import { useLanguage } from '../contexts/LanguageContext';
import styles from './PageLoaderScooter.module.css';

const PageLoaderScooter = ({ message = null, size = 'medium' }) => {
  const { language } = useLanguage();

  const defaultMessage = language === 'ru' 
    ? 'Загрузка данных...' 
    : 'Loading data...';

  const displayMessage = message || defaultMessage;

  const sizeClass = size === 'small' ? styles.small : 
                   size === 'large' ? styles.large : 
                   styles.medium;

  return (
    <div className={`${styles.pageLoader} ${sizeClass}`}>
      <div className={styles.loaderContent}>
        {/* Спиннер */}
        <div className={styles.spinner}>
          <div className={styles.spinnerRing}></div>
          <div className={styles.spinnerRing}></div>
          <div className={styles.spinnerRing}></div>
        </div>

        {/* Текст */}
        <p className={styles.loaderText}>
          {displayMessage}
        </p>
      </div>
    </div>
  );
};

export default PageLoaderScooter;
