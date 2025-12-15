'use client';

import { Star, MapPin, Calendar, Clock, Gauge, Fuel, Armchair, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { getTranslation } from '../locales/translations';
import { useRouter } from 'next/router';
import { calculateScooterPrice, formatPrice, countPrice } from '../utils/priceCalculator';
import CarBookingModal from './CarBookingModal';
import styles from './CarCard.module.css';
import Image from 'next/image';

// Рейтинги автомобилей по комфорту, пространству и экономичности
const carRatings = {
  'Almera': { comfort: 4.5, space: 5, economy: 5 },
  'Mirage': { comfort: 4, space: 3, economy: 5 },
  'Celerio': { comfort: 4, space: 3, economy: 5 },
  'Fortuner': { comfort: 5, space: 5, economy: 3 }
};

const CarCard = ({ car, rentalDays = 1, startDate, endDate, startTime, endTime, deliveryLocation, deliveryPrice }) => {
  const { language } = useLanguage();
  const [priceTotal, setPriceTotal] = useState(null)
  const [deposit, setDeposit] = useState(null)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false)
  const router = useRouter();
  
  // Извлекаем данные из структуры addBike
  const bikeData = car.addBike || {};
  const priceData = car.priceData || {};
  
  // Получаем массив изображений
  const images = bikeData.imageUrl || [];
  const hasMultipleImages = images && images.length > 1;
  
  // Функция для получения рейтингов по модели автомобиля
  const getCarRatings = (modelName) => {
    // Пытаемся найти точное совпадение
    if (carRatings[modelName]) {
      return carRatings[modelName];
    }
    
    // Если точного совпадения нет, ищем частичное совпадение
    const foundKey = Object.keys(carRatings).find(key => 
      modelName.toLowerCase().includes(key.toLowerCase()) || 
      key.toLowerCase().includes(modelName.toLowerCase())
    );
    
    if (foundKey) {
      return carRatings[foundKey];
    }
    
    // Возвращаем значения по умолчанию, если модель не найдена
    return { comfort: 4, space: 4, economy: 4 };
  };
  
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
  
  // Сбрасываем индекс при изменении автомобиля
  useEffect(() => {
    setCurrentImageIndex(0);
  }, [car.id]);
  
  // Рассчитываем цену за период аренды
  const calculatedPrice = countPrice(startDate, endDate, car?.priceData?.pricePeriods);
  const dailyPrice = priceData.addReservation?.priceday || bikeData.pricePerDay || 500;
  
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
    if (car) {
      setDeposit(car.priceData?.pricePeriods?.[0].deposit)
    }
    setPriceTotal(calculatedPrice)
  },[car])

  const {
    id,
    name = bikeData.name || `${bikeData.brand || ''} ${bikeData.model || ''}`.trim(),
    price = bikeData.priceDay,
    rating = bikeData.rating,
    reviews = bikeData.reviews,
    features = bikeData.features || [],
    location = bikeData.availableLocations?.[0] || 'Phuket',
    pickupTime = '10:00',
    year = bikeData.year,
    volume = bikeData.volume,
    mileage = bikeData.mileageNow
  } = car;
  
  // Получаем рейтинги для текущего автомобиля
  const carRatingsData = getCarRatings(name);
  
  // Получаем текущее изображение
  const currentImage = images[currentImageIndex];

  const handleCardClick = () => {
    // Создаем slug из brand, model и color
    const createCarSlug = (brand, model, color) => {
      const brandSlug = brand
        ?.toLowerCase()
        .replace(/[^a-z0-9а-яё]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '') || 'car';
  
      const modelSlug = model
        ?.toLowerCase()
        .replace(/[^a-z0-9а-яё]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '') || 'model';
  
      const colorSlug = color
        ?.toLowerCase()
        .replace(/[^a-z0-9а-яё]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '') || 'default';
  
      return `${brandSlug}-${modelSlug}-${colorSlug}`;
    };
  
    // Создаем slug для текущего автомобиля
    const slug = createCarSlug(bikeData.brand, bikeData.model, bikeData.color);
    
    // Переходим на страницу автомобиля
    router.push(`/cars/${slug}`);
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
              <span className={styles.emoji}>🚗</span>
            </div>
            <span className={styles.placeholderText}>
              {language === 'ru' ? 'Изображение автомобиля' : 'Car image'}
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className={styles.content}>

        {/* Header */}
        <div className={styles.header}>
          <h3 className={styles.name}>
            {name}
          </h3>
          <div className={styles.priceContainer}>
            <span className={styles.price}>от ฿{price}</span>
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
            <Users className={styles.starIcon} />
            <div className={styles.progressBarContainer}>
              {createRatingSegments(carRatingsData.space)}
            </div>
            <div className={styles.tooltip}>
              {language === 'ru' ? 'Пространство' : 'Space'}
            </div>
          </div>
          <div className={styles.rating}>
            <Fuel className={styles.starIcon} />
            <div className={styles.progressBarContainer}>
              {createRatingSegments(carRatingsData.economy)}
            </div>
            <div className={styles.tooltip}>
              {language === 'ru' ? 'Экономичность' : 'Economy'}
            </div>
          </div>
          <div className={styles.rating}>
            <Armchair className={styles.starIcon} />
            <div className={styles.progressBarContainer}>
              {createRatingSegments(carRatingsData.comfort)}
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
            <span>{year || '2023 - 2025'}</span>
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

        {/* Action Button */}
        <button 
          className={styles.checkAvailabilityButton}
          onClick={() => setIsBookingModalOpen(true)}
        >
          <span className={styles.buttonTextDesktop}>
            {language === 'ru' ? 'Проверить доступность автомобиля' : 'Check Car Availability'}
          </span>
          <span className={styles.buttonTextMobile}>
            {language === 'ru' ? 'Забронировать' : 'Book Now'}
          </span>
        </button>
      </div>

      {/* Booking Modal */}
      {isBookingModalOpen &&
      <CarBookingModal
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        carData={car}
      />
}
    </div>
  );
};

export default CarCard;

