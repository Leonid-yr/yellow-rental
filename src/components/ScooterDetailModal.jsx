'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { getTranslation } from '../locales/translations';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import BookingModal from './BookingModal';
import styles from './ScooterDetailModal.module.css';

const ScooterDetailModal = ({ isOpen, onClose, scooter }) => {
  const { language } = useLanguage();
  const [mounted, setMounted] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

  // Убеждаемся, что компонент смонтирован на клиенте
  useEffect(() => {
    setMounted(true);
  }, []);

  // Сбрасываем индекс изображения при смене скутера
  useEffect(() => {
    setCurrentImageIndex(0);
  }, [scooter?.id]);

  if (!isOpen || !mounted || !scooter) return null;

  const bikeData = scooter.addBike || {};

  const handleImageNavigation = (direction) => {
    if (!bikeData.imageUrl || !Array.isArray(bikeData.imageUrl)) return;
    
    const totalImages = bikeData.imageUrl.length;
    if (direction === 'prev') {
      setCurrentImageIndex((prev) => (prev === 0 ? totalImages - 1 : prev - 1));
    } else {
      setCurrentImageIndex((prev) => (prev === totalImages - 1 ? 0 : prev + 1));
    }
  };

  const getScooterClass = (volume) => {
    if (!volume) return 'N/A';
    if (volume <= 125) return language === 'ru' ? 'Эконом' : 'Economy';
    if (volume <= 150) return language === 'ru' ? 'Стандарт' : 'Standard';
    if (volume <= 200) return language === 'ru' ? 'Премиум' : 'Premium';
    return language === 'ru' ? 'Люкс' : 'Luxury';
  };

  const handleClose = () => {
    setCurrentImageIndex(0);
    setIsBookingModalOpen(false);
    onClose();
  };

  const modalContent = (
    <div className={styles.modalOverlay} onClick={handleClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>
            {bikeData.brand} {bikeData.model}
          </h2>
          <button className={styles.closeButton} onClick={handleClose}>
            <X className={styles.closeIcon} />
          </button>
        </div>

        <div className={styles.modalBody}>
          {/* Left Column - Images and Details */}
          <div className={styles.leftColumn}>
            {/* Image Gallery */}
            <div className={styles.imageGallery}>
              <div className={styles.mainImage}>
                {bikeData.imageUrl && Array.isArray(bikeData.imageUrl) && bikeData.imageUrl.length > 0 ? (
                  <>
                    <img 
                      src={bikeData.imageUrl[currentImageIndex]} 
                      alt={`${bikeData.brand} ${bikeData.model}`}
                      className={styles.mainImageImg}
                    />
                    {bikeData.imageUrl.length > 1 && (
                      <>
                        <button 
                          className={styles.navButton} 
                          onClick={() => handleImageNavigation('prev')}
                        >
                          <ChevronLeft />
                        </button>
                        <button 
                          className={styles.navButton} 
                          onClick={() => handleImageNavigation('next')}
                        >
                          <ChevronRight />
                        </button>
                      </>
                    )}
                  </>
                ) : (
                  <div className={styles.noImage}>
                    <span className={styles.noImageIcon}>🛵</span>
                    <span>{language === 'ru' ? 'Изображение недоступно' : 'Image not available'}</span>
                  </div>
                )}
              </div>
              
              {/* Thumbnail Images */}
              {bikeData.imageUrl && Array.isArray(bikeData.imageUrl) && bikeData.imageUrl.length > 1 && (
                <div className={styles.thumbnails}>
                  {bikeData.imageUrl.map((image, index) => (
                    <img
                      key={index}
                      src={image}
                      alt={`${bikeData.brand} ${bikeData.model} ${index + 1}`}
                      className={`${styles.thumbnail} ${index === currentImageIndex ? styles.thumbnailActive : ''}`}
                      onClick={() => setCurrentImageIndex(index)}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Scooter Details */}
            <div className={styles.details}>
              <h3 className={styles.detailsTitle}>
                {language === 'ru' ? 'Характеристики' : 'Specifications'}
              </h3>
              
              <div className={styles.detailsGrid}>
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>{language === 'ru' ? 'Бренд' : 'Brand'}:</span>
                  <span className={styles.detailValue}>{bikeData.brand}</span>
                </div>
                
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>{language === 'ru' ? 'Модель' : 'Model'}:</span>
                  <span className={styles.detailValue}>{bikeData.model}</span>
                </div>
                
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>{language === 'ru' ? 'Цвет' : 'Color'}:</span>
                  <span className={styles.detailValue}>{bikeData.color}</span>
                </div>
                
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>{language === 'ru' ? 'Год' : 'Year'}:</span>
                  <span className={styles.detailValue}>{bikeData.year}</span>
                </div>
                
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>{language === 'ru' ? 'Объем двигателя' : 'Engine Volume'}:</span>
                  <span className={styles.detailValue}>{bikeData.volume}cc</span>
                </div>
                
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>{language === 'ru' ? 'Класс' : 'Class'}:</span>
                  <span className={styles.detailValue}>{getScooterClass(bikeData.volume)}</span>
                </div>
                
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>{language === 'ru' ? 'Пробег' : 'Mileage'}:</span>
                  <span className={styles.detailValue}>{bikeData.mileageNow || 'N/A'} km</span>
                </div>
              </div>

              {/* Description */}
              {(() => {
                const description = language === 'ru' ? bikeData.descRus : bikeData.descEng;
                return description && description.trim() && (
                  <div className={styles.description}>
                    <h4 className={styles.descriptionTitle}>
                      {language === 'ru' ? 'Описание' : 'Description'}
                    </h4>
                    <div className={styles.descriptionContent}>
                      <ReactMarkdown>
                        {description}
                      </ReactMarkdown>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>

          {/* Right Column - Action Button */}
          <div className={styles.rightColumn}>
            <div className={styles.actionCard}>
              <h3 className={styles.actionTitle}>
                {language === 'ru' ? 'Проверить доступность' : 'Check Availability'}
              </h3>
              
              <p className={styles.actionDescription}>
                {language === 'ru' 
                  ? 'Выберите даты и время аренды, чтобы проверить доступность этого скутера'
                  : 'Select rental dates and time to check availability of this scooter'
                }
              </p>

              <button 
                className={styles.checkAvailabilityButton}
                onClick={() => setIsBookingModalOpen(true)}
              >
                {language === 'ru' ? 'Проверить доступность скутера' : 'Check Scooter Availability'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      <BookingModal 
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        scooter={scooter}
      />
    </div>
  );

  return createPortal(modalContent, document.body);
};

export default ScooterDetailModal;
