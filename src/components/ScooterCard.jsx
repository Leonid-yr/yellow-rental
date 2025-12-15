'use client';

import { Star, MapPin, Calendar, Clock, Gauge, Fuel, Armchair } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { getTranslation } from '../locales/translations';
import { useRouter } from 'next/router';
import { calculateScooterPrice, formatPrice, countPrice } from '../utils/priceCalculator';
import styles from './ScooterCard.module.css';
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

const ScooterCard = ({ scooter, rentalDays = 1, startDate, endDate, startTime, endTime, deliveryLocation, deliveryPrice, badge }) => {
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
  
  // Функция для расчета процента заполнения прогресс-бара
  const getProgressPercentage = (rating) => {
    return (rating / 5) * 100;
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
  
  // Сбрасываем индекс при изменении скутера
  useEffect(() => {
    // console.log("SCOOTERS",scooter )
    setCurrentImageIndex(0);
  }, [scooter.id]);
//Расчитыает стоимость за время аренды
  const calculatePriceForTime = (startTime, endTime, calculatedPrice, endDate, startDate) => {
    // Функция для преобразования времени в минуты
    const toMinutes = (time) => {
      const [h, m] = time.split(':').map(Number);
      return h * 60 + m;
    };
  
    // Функция для расчета разницы в днях
    const calculateDays = (startDate, endDate) => {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const diffTime = Math.abs(end - start);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return Math.max(diffDays, 1); // Минимум 1 день
    };
  
    const start = toMinutes(startTime);
    const end = toMinutes(endTime);
    
    // Если время окончания меньше или равно времени начала
    if (end <= start) {
      return 0;
    }
  
    // Рассчитываем количество часов
    const durationHours = (end - start) / 60;
    
    // Рассчитываем стоимость по часам
    const hourlyCost = durationHours * 50;
    
    // Рассчитываем стоимость за один день
    const totalDays = calculateDays(startDate, endDate);
    const costPerDay = calculatedPrice / totalDays;
    
    // Берем минимальное значение между почасовой стоимостью и стоимостью за день
    const finalCost = Math.min(hourlyCost, costPerDay);
    
    // Округляем до ближайших 50
    const roundedCost = Math.round(finalCost / 50) * 50;
    
    return roundedCost;
  };
  
  // Рассчитываем цену за период аренды
  const calculatedPrice = countPrice(startDate, endDate, scooter?.priceData?.pricePeriods);
  const dailyPrice = priceData.addReservation?.priceday || bikeData.pricePerDay || 2540;
  const priceForTime = calculatePriceForTime(startTime, endTime, calculatedPrice, endDate, startDate);
  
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
    setPriceTotal(calculatedPrice+priceForTime)
  },[scooter])

  const {
    id,
    name = bikeData.name || `${bikeData.brand || ''} ${bikeData.model || ''}`.trim(),
    price = calculatedPrice 
      ? formatPrice(calculatedPrice+priceForTime)
      : formatPrice(dailyPrice),
    rating = bikeData.rating,
    reviews = bikeData.reviews,
    features = bikeData.features || [],
    // available = bikeData.available !== false,
    location = bikeData.availableLocations?.[0] || 'Phuket',
    pickupTime = '10:00',
    year = bikeData.year,
    volume = bikeData.volume,
    mileage = bikeData.mileageNow
  } = scooter;
  
  // Получаем рейтинги для текущего скутера
  const scooterRatingsData = getScooterRatings(name);
  
  // Получаем текущее изображение
  const currentImage = images[currentImageIndex];

  return (
    <div className={styles.card}>
      {/* Image Container */}
      <div className={styles.imageContainer}>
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
        
        {/* Badge positioned in top-right corner of image */}
        {badge && (
          <div className={`${styles.badge} ${styles[`badge-${badge}`]}`}>
            {badge === 'exact' 
              ? (language === 'ru' ? 'Ваш выбор' : 'Your Choice')
              : (language === 'ru' ? 'Похожий' : 'Similar')
            }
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
            <span>{year}</span>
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
            
            router.push(`/scooter/${id}?${params.toString()}`);
          }}
        >
          <span className={styles.buttonTextDesktop}>
            {language === 'ru' ? 'Забронировать' : 'Book Now'}
          </span>
          <span className={styles.buttonTextMobile}>
            {language === 'ru' ? 'Забронировать' : 'Book Now'}
          </span>
        </button>
      </div>
    </div>
  );
};

export default ScooterCard;