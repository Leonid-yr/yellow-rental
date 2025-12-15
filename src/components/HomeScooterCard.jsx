'use client';

import { Star, MapPin, Calendar, Clock, Gauge, Fuel, Armchair } from 'lucide-react';
import { useState } from 'react';
import { useRouter } from 'next/router';
import { useLanguage } from '../contexts/LanguageContext';
import { getTranslation } from '../locales/translations';
import BookingModal from './BookingModal';
import styles from './HomeScooterCard.module.css';
import Image from 'next/image';

// Рейтинги скутеров по комфорту, скорости и экономичности
const scooterRatings = {
  'PCX 160 ABS': { comfort: 5, speed: 5, economy: 4 },
  'Click 160': { comfort: 4, speed: 5, economy: 4 },
  'Honda Scoopy Urban': { comfort: 3.5, speed: 4, economy: 5 },
  'Aerox': { comfort: 4, speed: 5, economy: 4 },
  'Nmax': { comfort: 5, speed: 4, economy: 4 },
  'Scoopy': { comfort: 4, speed: 4, economy: 5 },
  'Honda PCX 160': { comfort: 4.5, speed: 5, economy: 4 },
  'Yamaha Aerox ABS': { comfort: 4.5, speed: 5, economy: 4 },
  'CBR150R': { comfort: 3, speed: 5, economy: 4 },
  'Click 150i': { comfort: 4, speed: 4, economy: 4.5 },
  'ADV 160': { comfort: 5, speed: 5, economy: 4 },
  'Lead': { comfort: 5, speed: 4, economy: 5 },
  'Click 125i': { comfort: 4, speed: 4, economy: 5 },
  'Honda Click 160 ABS': { comfort: 4.5, speed: 5, economy: 4 },
  'Fazzio': { comfort: 4, speed: 4, economy: 5 },
  'Click 125': { comfort: 3.5, speed: 4, economy: 5 },
  'Grand Filano': { comfort: 5, speed: 4, economy: 5 },
  'Forza 350': { comfort: 5, speed: 5, economy: 3.5},
  'Xmax 300': { comfort: 5, speed: 5, economy: 3.5}
};

const HomeScooterCard = ({ scooter }) => {
  const { language } = useLanguage();
  const router = useRouter();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  
  // Извлекаем данные из структуры addBike
  const bikeData = scooter.addBike || {};
  
  // Получаем массив изображений
  const images = bikeData.imageUrl || [];
  const hasMultipleImages = images && images.length > 1;
  
  // Функция для получения рейтингов по модели скутера
  const getScooterRatings = (modelName) => {
    // Пытаемся найти точное совпадение
    if (scooterRatings[modelName]) {
      return scooterRatings[modelName];
    }
    
    // Если точного совпадения нет, ищем частичное совпадение
    const foundKey = Object.keys(scooterRatings).find(key => 
      modelName.toLowerCase().includes(key.toLowerCase()) || 
      key.toLowerCase().includes(modelName.toLowerCase())
    );
    
    if (foundKey) {
      return scooterRatings[foundKey];
    }
    
    // Возвращаем значения по умолчанию, если модель не найдена
    return { comfort: 4, speed: 4, economy: 4 };
  };
  
  // Сбрасываем индекс при изменении скутера
  const handleImageChange = () => {
    if (hasMultipleImages) {
      setCurrentImageIndex((prev) => 
        prev === images.length - 1 ? 0 : prev + 1
      );
    }
  };

  const {
    id,
    name = bikeData.name || `${bikeData.brand || ''} ${bikeData.model || ''}`.trim(),
    rating = bikeData.rating || 4.5,
    reviews = bikeData.reviews || 0,
    features = bikeData.features || [],
    location = bikeData.availableLocations?.[0] || 'Phuket',
    year = bikeData.year,
    volume = bikeData.volume,
    mileage = bikeData.mileageNow
  } = scooter;
  
  // Получаем рейтинги для текущего скутера
  const scooterRatingsData = getScooterRatings(name);
  
  // Функция для создания сегментов рейтинга
  const createRatingSegments = (rating) => {
    const segments = [];
    const fullSegments = Math.floor(rating);
    const partialSegment = rating - fullSegments;
    
    // Создаем 5 сегментов
    for (let i = 0; i < 5; i++) {
      let segmentClass = `${styles.ratingSegment} ${styles[`segment${i + 1}`]}`;
      
      if (i < fullSegments) {
        // Полностью заполненные сегменты
        segmentClass += ` ${styles.filled}`;
      } else if (i === fullSegments && partialSegment > 0) {
        // Частично заполненный сегмент
        segmentClass += ` ${styles.partial}`;
      }
      
      segments.push(
        <div 
          key={i} 
          className={segmentClass}
          style={i === fullSegments && partialSegment > 0 ? {
            '--partial-width': `${(1 - partialSegment) * 100}%`
          } : {}}
        />
      );
    }
    
    return segments;
  };
  
  // Получаем текущее изображение
  const currentImage = images[currentImageIndex];

  const handleCardClick = () => {
    // Создаем slug из brand, model, color и номера скутера
    const createSlug = (brand, model, color, bikeNumber) => {
      const brandSlug = brand
        .toLowerCase()
        .replace(/[^a-z0-9а-яё]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');
  
      const modelSlug = model
        .toLowerCase()
        .replace(/[^a-z0-9а-яё]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');
  
      const colorSlug = color
        .toLowerCase()
        .replace(/[^a-z0-9а-яё]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');
  
      const bikeNumberSlug = bikeNumber !== undefined && bikeNumber !== null
        ? bikeNumber
            .toString()
            .toLowerCase()
            .replace(/[^a-z0-9а-яё]/g, '-')
            .replace(/-+/g, '-')
            .replace(/^-|-$/g, '')
        : '';

      return [brandSlug, modelSlug, colorSlug, bikeNumberSlug].filter(Boolean).join('-');
    };
  
    const bikeInfo = scooter.addBike || {};
    const slug = createSlug(bikeInfo.brand, bikeInfo.model, bikeInfo.color, bikeInfo.bikeNumber);
    router.push(`/scooters/${slug}`);
  };

  return (
    <div className={styles.card}>
      {/* Image Container */}
      <div className={styles.imageContainer} onClick={handleCardClick}>
        {currentImage ? (
          <Image 
            src={currentImage} 
            alt={name} 
            className={styles.image}
            width={200}
            height={200}
            quality={85}
            loading="lazy"
          />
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
        
        {/* Image indicator for multiple images */}
        {/* {hasMultipleImages && (
          <div className={styles.imageIndicator}>
            <span className={styles.indicatorText}>
              {currentImageIndex + 1}/{images.length}
            </span>
          </div>
        )} */}
      </div>

      {/* Content */}
      <div className={styles.content}>
        {/* Header */}
        <div className={styles.header}>
          <h3 className={styles.name}>
            {name}
          </h3>
          <div className={styles.priceContainer}>
            <span className={styles.price}>{bikeData.priceDay ? language === 'ru' ? `от ฿${bikeData.priceDay}` : `from ฿${bikeData.priceDay}`: '-'}</span>
            <span className={styles.priceLabel}>
              {language === 'ru' ? 'в день' : 'per day'}
            </span>
          </div>
        </div>

        {/* Rating */}
        <div className={styles.ratingContainer}>
          <div className={styles.rating}>
            <Gauge className={styles.starIcon} />
            <div className={styles.progressBarContainer}>
              {createRatingSegments(scooterRatingsData.speed)}
            </div>
            <div className={styles.tooltip}>
              {language === 'ru' ? 'Скорость' : 'Speed'}
            </div>
          </div>
          <div className={styles.rating}>
            <Fuel className={styles.starIcon} />
            <div className={styles.progressBarContainer}>
              {createRatingSegments(scooterRatingsData.economy)}
            </div>
            <div className={styles.tooltip}>
              {language === 'ru' ? 'Экономичность' : 'Economy'}
            </div>
          </div>
          <div className={styles.rating}>
            <Armchair className={styles.starIcon} />
            <div className={styles.progressBarContainer}>
              {createRatingSegments(scooterRatingsData.comfort)}
            </div>
            <div className={styles.tooltip}>
              {language === 'ru' ? 'Комфорт' : 'Comfort'}
            </div>
          </div>
        </div>

        {/* Additional Info */}
        <div className={styles.additionalInfo}>
          <div className={styles.infoItem}>
            <Calendar className={styles.infoIcon} />
            <span>2023 - 2025</span>
          </div>
          {volume && (
            <div className={styles.infoItem}>
              <span className={styles.infoIcon}>⚙️</span>
              <span>{volume}cc</span>
            </div>
          )}
        </div>

        {/* Features */}
        {features && features.length > 0 && (
          <div className={styles.features}>
            {features.slice(0, 2).map((feature, index) => (
              <span 
                key={index} 
                className={styles.feature}
              >
                {feature}
              </span>
            ))}
          </div>
        )}

        {/* Location */}
        {/* {location && (
          <div className={styles.location}>
            <MapPin className={styles.locationIcon} />
            <span>{location}</span>
          </div>
        )} */}

        {/* Action Button */}
        <button 
          className={styles.checkAvailabilityButton}
          onClick={() => setIsBookingModalOpen(true)}
        >
          <span className={styles.buttonTextDesktop}>
          {language === 'ru' ? 'Проверить цену' : 'Check Price'}
          </span>
          <span className={styles.buttonTextMobile}>
          {language === 'ru' ? 'Проверить цену' : 'Check Price'}
          </span>
        </button>
      </div>

      {/* Booking Modal */}
      <BookingModal 
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        scooter={scooter.addBike}
      />
    </div>
  );
};

export default HomeScooterCard;
