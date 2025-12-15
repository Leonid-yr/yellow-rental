'use client';

import { useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import styles from './LoadingSpinner.module.css';

const LoadingSpinner = ({ message = null, isOpen }) => {
  const { language } = useLanguage();

  // Блокируем скроллинг body при активации LoadingSpinner
  useEffect(() => {
    if (isOpen) {
      // Сохраняем текущую позицию прокрутки и активный элемент
      // scrollPositionRef.current = window.pageYOffset || document.documentElement.scrollTop;
      // activeElementRef.current = document.activeElement;
      
      // Блокируем прокрутку
      document.body.style.overflow = 'hidden';
      document.body.style.position = 'fixed';
      // document.body.style.top = `-${scrollPositionRef.current}px`;
      document.body.style.width = '100%';
    } else {
      // Восстанавливаем прокрутку
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      
      // Восстанавливаем позицию скролла без анимации
      // window.scrollTo({
      //   top: scrollPositionRef.current,
      //   left: 0,
      //   behavior: 'instant'
      // });
      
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
