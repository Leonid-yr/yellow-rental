import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useLanguage } from '../../contexts/LanguageContext';
import { getTranslation } from '../../locales/translations';
import { api } from '../../utils/api';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import BookingModal from '../../components/BookingModal';
import PageLoader from '../../components/PageLoader';
import styles from '../../styles/EachScooter.module.css';

export default function EachScooterPage() {
  const { language } = useLanguage();
  const router = useRouter();
  const { id } = router.query;
  
  const [scooter, setScooter] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

  useEffect(() => {
    if (id) {
      fetchScooterDetails();
    }
  }, [id]);

  // Сбрасываем индекс изображения при смене скутера
  useEffect(() => {
    setCurrentImageIndex(0);
  }, [scooter?.id]);

  const fetchScooterDetails = async () => {
    try {
      setLoading(true);
      const bikeData = await api.getNeedBike(id);
      if(bikeData) {
        setScooter(bikeData.data.addBike);
      }
    } catch (err) {
      console.error('Error fetching scooter details:', err);
      setError('Failed to load scooter details');
    } finally {
      setLoading(false);
    }
  };

  const handleImageNavigation = (direction) => {
    if (!scooter?.imageUrl || !Array.isArray(scooter.imageUrl)) return;
    
    const totalImages = scooter.imageUrl.length;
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

  const handleBackToHome = () => {
    router.push('/#scooters-section');
  };

  if (loading) {
    return (
      <PageLoader 
        message={language === 'ru' ? 'Загрузка скутера...' : 'Loading scooter...'} 
        size="large"
      />
    );
  }

  if (error || !scooter) {
    return (
      <div className={styles.errorContainer}>
        <div className={styles.errorContent}>
          <div className={styles.errorIcon}>⚠️</div>
          <h2 className={styles.errorTitle}>{getTranslation(language, 'error')}</h2>
          <p className={styles.errorMessage}>{error || 'Scooter not found'}</p>
          <button onClick={handleBackToHome} className={styles.backButton}>
            {language === 'ru' ? 'Вернуться на главную' : 'Back to Home'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <button onClick={handleBackToHome} className={styles.backButton}>
          <ArrowLeft className={styles.backIcon} />
          {language === 'ru' ? 'Вернуться к скутерам' : 'Back to Scooters'}
        </button>
        <h1 className={styles.title}>
          {scooter.brand} {scooter.model}
        </h1>
      </div>

      <div className={styles.content}>
        {/* Left Column - Images and Booking */}
        <div className={styles.leftColumn}>
          {/* Image Gallery */}
          <div className={styles.imageGallery}>
            <div className={styles.mainImage}>
              {scooter.imageUrl && Array.isArray(scooter.imageUrl) && scooter.imageUrl.length > 0 ? (
                <>
                  <img 
                    src={scooter.imageUrl[currentImageIndex]} 
                    alt={`${scooter.brand} ${scooter.model}`}
                    className={styles.mainImageImg}
                  />
                  {scooter.imageUrl.length > 1 && (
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
            {scooter.imageUrl && Array.isArray(scooter.imageUrl) && scooter.imageUrl.length > 1 && (
              <div className={styles.thumbnails}>
                {scooter.imageUrl.map((image, index) => (
                  <img
                    key={index}
                    src={image}
                    alt={`${scooter.brand} ${scooter.model} ${index + 1}`}
                    className={`${styles.thumbnail} ${index === currentImageIndex ? styles.thumbnailActive : ''}`}
                    onClick={() => setCurrentImageIndex(index)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Booking Section */}
          <div className={styles.bookingSection}>
            <h3 className={styles.bookingTitle}>
              {language === 'ru' ? 'Проверить доступность' : 'Check Availability'}
            </h3>
            
            <p className={styles.bookingDescription}>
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

        {/* Right Column - Specifications and Description */}
        <div className={styles.rightColumn}>
          {/* Specifications */}
          <div className={styles.specifications}>
            <h3 className={styles.specificationsTitle}>
              {language === 'ru' ? 'Характеристики' : 'Specifications'}
            </h3>
            
            <div className={styles.specificationsGrid}>
              <div className={styles.specItem}>
                <span className={styles.specLabel}>{language === 'ru' ? 'Бренд' : 'Brand'}:</span>
                <span className={styles.specValue}>{scooter.brand}</span>
              </div>
              
              <div className={styles.specItem}>
                <span className={styles.specLabel}>{language === 'ru' ? 'Модель' : 'Model'}:</span>
                <span className={styles.specValue}>{scooter.model}</span>
              </div>
              
              <div className={styles.specItem}>
                <span className={styles.specLabel}>{language === 'ru' ? 'Цвет' : 'Color'}:</span>
                <span className={styles.specValue}>{scooter.color}</span>
              </div>
              
              <div className={styles.specItem}>
                <span className={styles.specLabel}>{language === 'ru' ? 'Год' : 'Year'}:</span>
                <span className={styles.specValue}>{scooter.year}</span>
              </div>
              
              <div className={styles.specItem}>
                <span className={styles.specLabel}>{language === 'ru' ? 'Объем двигателя' : 'Engine Volume'}:</span>
                <span className={styles.specValue}>{scooter.volume}cc</span>
              </div>
              
              <div className={styles.specItem}>
                <span className={styles.specLabel}>{language === 'ru' ? 'Класс' : 'Class'}:</span>
                <span className={styles.specValue}>{getScooterClass(scooter.volume)}</span>
              </div>
              
              <div className={styles.specItem}>
                <span className={styles.specLabel}>{language === 'ru' ? 'Пробег' : 'Mileage'}:</span>
                <span className={styles.specValue}>{scooter.mileageNow || 'N/A'} km</span>
              </div>
            </div>
          </div>

          {/* Description */}
          {(() => {
            const description = language === 'ru' ? scooter.descRus : scooter.descEng;
            return description && description.trim() && (
              <div className={styles.description}>
                <h3 className={styles.descriptionTitle}>
                  {language === 'ru' ? 'Описание' : 'Description'}
                </h3>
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

      {/* Booking Modal */}
      <BookingModal 
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        scooter={{ addBike: scooter }}
      />
    </div>
  );
}
