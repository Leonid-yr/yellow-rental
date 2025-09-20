'use client';

import { Star, MapPin, Calendar, Clock, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { getTranslation } from '../locales/translations';
import { useRouter } from 'next/router';
import { calculateScooterPrice, formatPrice, countPrice } from '../utils/priceCalculator';
import styles from './ScooterCard.module.css';

const ScooterCard = ({ scooter, rentalDays = 1, startDate, endDate, startTime, endTime, deliveryLocation, deliveryPrice }) => {
  const { language } = useLanguage();
  const [priceTotal, setPriceTotal] = useState(null)
  const [deposit, setDeposit] = useState(null)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const router = useRouter();
  // Извлекаем данные из структуры addBike
  const bikeData = scooter.addBike || {};
  const priceData = scooter.priceData || {};
  
  // Получаем массив изображений
  const images = bikeData.imageUrl || [];
  const hasMultipleImages = images && images.length > 1;
  
  // Сбрасываем индекс при изменении скутера
  useEffect(() => {
    // console.log("SCOOTERS",scooter )
    setCurrentImageIndex(0);
  }, [scooter.id]);
  
  // Рассчитываем цену за период аренды
  const calculatedPrice = countPrice(startDate, endDate, scooter?.priceData?.pricePeriods);
  const dailyPrice = priceData.addReservation?.priceday || bikeData.pricePerDay || 2540;
  
  // Функции навигации по изображениям
  const goToPreviousImage = (e) => {
    e.stopPropagation(); // Предотвращаем клик по карточке
    if (hasMultipleImages) {
      setCurrentImageIndex((prev) => 
        prev === 0 ? images.length - 1 : prev - 1
      );
    }
  };
  
  const goToNextImage = (e) => {
    e.stopPropagation(); // Предотвращаем клик по карточке
    if (hasMultipleImages) {
      setCurrentImageIndex((prev) => 
        prev === images.length - 1 ? 0 : prev + 1
      );
    }
  };
  useEffect(()=>{
    if (scooter) {
      // console.log("ПРОВЕРЯЕМ ПРАЙС ДАТА И В НЕЙ ДЕПОЗИТ", scooter)
    setDeposit(scooter.priceData?.pricePeriods?.[0].deposit)
    }
    setPriceTotal(calculatedPrice)
  },[scooter])

  const {
    id,
    name = bikeData.name || `${bikeData.brand || ''} ${bikeData.model || ''}`.trim(),
    price = calculatedPrice 
      ? formatPrice(calculatedPrice)
      : formatPrice(dailyPrice),
    rating = bikeData.rating,
    reviews = bikeData.reviews,
    features = bikeData.features || [],
    // available = bikeData.available !== false,
    location = bikeData.availableLocations?.[0] || 'Phuket',
    pickupTime = '10:00'
  } = scooter;
  
  // Получаем текущее изображение
  const currentImage = images[currentImageIndex];

  return (
    <div className={styles.card} onClick={()=> console.log(calculatedPrice)}>
      {/* Image Container with Navigation */}
      <div className={styles.imageContainer}>
        {images && images.length > 0 && images[currentImageIndex] ? (
          <>
            <img 
              src={images[currentImageIndex]} 
              alt={name} 
              className={styles.image}
            />
            
            {/* Navigation Arrows */}
            {hasMultipleImages && (
              <>
                <button 
                  className={styles.navButton} 
                  onClick={goToPreviousImage}
                  aria-label="Previous image"
                >
                  <ChevronLeft className={styles.navIcon} />
                </button>
                <button 
                  className={`${styles.navButton} ${styles.navButtonRight}`} 
                  onClick={goToNextImage}
                  aria-label="Next image"
                >
                  <ChevronRight className={styles.navIcon} />
                </button>
              </>
            )}
            
            {/* Image Indicators */}
            {hasMultipleImages && (
              <div className={styles.imageIndicators}>
                {images.map((_, index) => (
                  <button
                    key={index}
                    className={`${styles.indicator} ${
                      index === currentImageIndex ? styles.indicatorActive : ''
                    }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setCurrentImageIndex(index);
                    }}
                    aria-label={`Go to image ${index + 1}`}
                  />
                ))}
              </div>
            )}
          </>
        ) : (
          <div className={styles.imagePlaceholder}>
            <div className={styles.placeholderIcon}>
              <span className={styles.emoji}>🛵</span>
            </div>
            <span className={styles.placeholderText}>
              {language === 'ru' ? 'Изображение скутера' : 'Scooter image'}
            </span>
          </div>
        )}
      </div>

      {/* Header */}
      <div className={styles.header}>
        <h3 className={styles.name}>
          {name}
        </h3>
        <div className={styles.priceContainer}>
          <span className={styles.price}>{price}</span>
          <span className={styles.priceLabel}>
            {rentalDays > 1 
              ? `${rentalDays} ${getTranslation(language, 'days')}` 
              : getTranslation(language, 'perDay')
            }
          </span>
        </div>
      </div>

      {/* Rating */}
      <div className={styles.ratingContainer}>
        <div className={styles.rating}>
          <Star className={styles.starIcon} />
          <span className={styles.ratingValue}>{rating}</span>
          <span className={styles.reviews}>({reviews} {getTranslation(language, 'reviews')})</span>
        </div>
          <span className={styles.availabilityBadge}>
            {getTranslation(language, 'available')}
          </span>
      </div>

      {/* Features */}
      {features && features.length > 0 && (
        <div className={styles.features}>
          {features.slice(0, 3).map((feature, index) => (
            <span 
              key={index} 
              className={styles.feature}
            >
              {feature}
            </span>
          ))}
        </div>
      )}

      {/* Location & Pickup */}
      {location && (
        <div className={styles.location}>
          <MapPin className={styles.locationIcon} />
          <span>{location}</span>
        </div>
      )}

      {/* Pickup Time */}
      {pickupTime && (
        <div className={styles.pickupTime}>
          <Clock className={styles.clockIcon} />
          <span>{language === 'ru' ? 'Забрать:' : 'Pickup:'} {pickupTime}</span>
        </div>
      )}

      {/* Action Button */}
      <button 
        className={`${styles.bookButton} ${styles.bookButtonAvailable}`}
        onClick={() => {
          // Сохраняем цену в localStorage для безопасности
          if (priceTotal) {
            localStorage.setItem(`scooter_price_${id}`, priceTotal.toString());
          }
          if (deposit) {
            localStorage.setItem(`scooter_deposit_${id}`, deposit.toString());
          }
          
          const currentQuery = router.asPath.split('?')[1];
          const params = new URLSearchParams();
          if (currentQuery) {
            params.append('from', `?${currentQuery}`);
          }
          
          // Передаем параметры аренды (без цены и депозита)
          if (startDate) params.append('startDate', startDate);
          if (endDate) params.append('endDate', endDate);
          if (startTime) params.append('startTime', startTime);
          if (endTime) params.append('endTime', endTime);
          if (deliveryLocation) params.append('deliveryLocation', deliveryLocation);
          if (deliveryPrice) params.append('deliveryPrice', deliveryPrice);

          
          // Передаем базовую информацию о скутере через URL для быстрого отображения
          // if (bikeData.brand) params.append('brand', bikeData.brand);
          // if (bikeData.model) params.append('model', bikeData.model);
          // if (bikeData.color) params.append('color', bikeData.color);
          // if (bikeData.year) params.append('year', bikeData.year);
          // if (bikeData.volume) params.append('volume', bikeData.volume);
          // if (bikeData.mileageNow) params.append('mileage', bikeData.mileageNow);
          
          router.push(`/scooter/${id}?${params.toString()}`);
        }}
      >
        {getTranslation(language, 'bookThisScooter')}
      </button>

      {/* Quick Info */}
      <div className={styles.footer}>
        <div className={styles.footerContent}>
          <span>{getTranslation(language, 'insuranceIncluded')}</span>
          <span>{getTranslation(language, 'freeHelmet')}</span>
        </div>
      </div>
    </div>
  );
};

export default ScooterCard;