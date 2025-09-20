import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useLanguage } from '../contexts/LanguageContext';
import { getTranslation } from '../locales/translations';
import { api } from '../utils/api';
import { addPricesToScooters } from '../utils/priceMatcher';
import { cacheScooters, cachePrices } from '../utils/dataCache';
import { ArrowLeft, MapPin, Calendar, Clock, Truck } from 'lucide-react';
import ScooterCard from '../components/ScooterCard';
import ScooterFilters from '../components/ScooterFilters';
import PageLoader from '../components/PageLoader';
import { countPrice } from '../utils/priceCalculator';
import styles from '../styles/Scooters.module.css';

export default function ScootersPage() {
  const { language } = useLanguage();
  const router = useRouter();
  const [scooters, setScooters] = useState([]);
  const [filteredScooters, setFilteredScooters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({});
  const [sort, setSort] = useState({});

  const { startDate, endDate, startTime, endTime, deliveryLocation, deliveryPrice, scrollTo } = router.query;

  useEffect(() => {

    if (startDate) {
      fetchScooters();
      // console.log("Получаем получаем даты даты", startDate, endDate, startTime, endTime, deliveryLocation);
    }
  }, [startDate, endDate, startTime, endTime, deliveryLocation]);

  // Скроллинг к конкретному скутеру после загрузки данных
  useEffect(() => {
    if (scrollTo && filteredScooters.length > 0 && !loading) {
      console.log(`🎯 Scrolling to scooter: ${scrollTo}`);
      // Небольшая задержка для завершения рендеринга
      setTimeout(() => {
        const scooterElement = document.getElementById(`scooter-${scrollTo}`);
        if (scooterElement) {
          console.log(`✅ Found scooter element, scrolling...`);
          scooterElement.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'center' 
          });
          
          // Добавляем визуальное выделение
          // scooterElement.style.transition = 'box-shadow 0.3s ease';
          // scooterElement.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.5)';
          
          // Убираем выделение через 3 секунды
          setTimeout(() => {
            scooterElement.style.boxShadow = '';
          }, 3000);

          // Очищаем параметр scrollTo из URL
          const url = new URL(window.location);
          url.searchParams.delete('scrollTo');
          window.history.replaceState({}, '', url);
        } else {
          console.log(`❌ Scooter element not found: scooter-${scrollTo}`);
        }
      }, 100);
    }
  }, [scrollTo, filteredScooters, loading]);

  // Функция для проверки пересечения дат
  const checkDateOverlap = (requestedStart, requestedEnd, bookingStart, bookingEnd) => {
    const reqStart = new Date(requestedStart);
    const reqEnd = new Date(requestedEnd);
    const bookStart = new Date(bookingStart);
    const bookEnd = new Date(bookingEnd);
    
    // Нормализуем даты (убираем время)
    const normalizeDate = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
    
    const normReqStart = normalizeDate(reqStart);
    const normReqEnd = normalizeDate(reqEnd);
    const normBookStart = normalizeDate(bookStart);
    const normBookEnd = normalizeDate(bookEnd);
    
    // Проверяем пересечение: начало запроса <= конец бронирования И конец запроса >= начало бронирования
    return normReqStart <= normBookEnd && normReqEnd >= normBookStart;
  };

  const fetchScooters = async () => {
    try {
      setLoading(true);
      
      const [bikesResponse, bookingsResponse, pricesResponse, bookingNewResponse] = await Promise.all([
        api.getBikes(),
        api.getBookings(),
        api.getBikesPrices(),
        api.getBookingNew()
      ]);
      
      if (bikesResponse.success && bookingsResponse.success && pricesResponse.success && bookingNewResponse.success) {
        // Выводим все документы из коллекции bookingNew в консоль
        // console.log('📋 BookingNew documents:', bookingNewResponse.data);
        const forbiddenBrands = ['Playstation', 'Suzuki', 'Mitsubishi', 'Nissan'];

        const filteredScooters = bikesResponse.data.filter(item => 
          item.addBike &&
          !forbiddenBrands.includes(item.addBike.brand || '') &&
          item.addBike.cantRent !== true &&
          item.addBike.sell !== true
        );
        
        const bookings = bookingsResponse.data;
        const bookingNewData = bookingNewResponse.data;
        
        const scootersWithBookings = filteredScooters.map(scooter => {
          const scooterBookings = bookings.filter(booking => 
            booking.addBooking?.id === scooter.id
          );
          
          // Проверяем бронирования из коллекции bookingNew для этого скутера
          const scooterBookingNew = bookingNewData.filter(booking => 
            booking.scooterId === scooter.id
          );
          
          let latestBooking = null;
          if (scooterBookings.length > 0) {
            latestBooking = scooterBookings.reduce((latest, current) => {
              // Определяем дату для сравнения для текущего элемента
              const currentDateToCompare = new Date(
                current.addBooking?.dateFinishContract || 
                current.addBooking?.dateEnd || 
                0
              );
              
              // Определяем дату для сравнения для предыдущего элемента
              const latestDateToCompare = new Date(
                latest.addBooking?.dateFinishContract || 
                latest.addBooking?.dateEnd || 
                0
              );
              
              return currentDateToCompare > latestDateToCompare ? current : latest;
            });
          }
          
          return {
            ...scooter,
            booking: latestBooking ? {
              dateStart: latestBooking.addBooking?.dateStart,
              dateEnd: latestBooking.addBooking?.dateFinishContract || latestBooking.addBooking?.dateEnd
            } : null,
            bookingNew: scooterBookingNew // Добавляем бронирования из bookingNew
          };
        });

        let availableScooters;
        
        if (!startDate || !endDate) {
          // console.log('⚠️ No dates provided in URL, showing all scooters');
          availableScooters = scootersWithBookings;
        } else {
          // console.log('🔍 Filtering scooters by booking dates...');
          // console.log('📅 Requested dates:', { startDate, endDate });
          
          availableScooters = scootersWithBookings.filter(scooter => {
            const requestedStartDate = new Date(startDate);
            const requestedEndDate = new Date(endDate);
            
            // Проверяем пересечение с бронированиями из bookingNew
            if (scooter.bookingNew && scooter.bookingNew.length > 0) {
              const hasOverlap = scooter.bookingNew.some(booking => {
                // Проверяем только активные бронирования (не отмененные)
                if (booking.status === 'cancelled') {
                  return false;
                }
                
                const bookingStart = booking.startDate;
                const bookingEnd = booking.endDate;
                
                if (!bookingStart || !bookingEnd) {
                  return false;
                }
                
                const hasDateOverlap = checkDateOverlap(
                  requestedStartDate, 
                  requestedEndDate, 
                  bookingStart, 
                  bookingEnd
                );
                
                if (hasDateOverlap) {
                  console.log(`❌ Scooter ${scooter.id} (${scooter.addBike?.brand} ${scooter.addBike?.model}): Overlaps with bookingNew booking ${booking.id} (${bookingStart} - ${bookingEnd})`);
                }
                
                return hasDateOverlap;
              });
              
              if (hasOverlap) {
                return false; // Скутер недоступен из-за пересечения с bookingNew
              }
            }
            
            // Проверяем существующие бронирования из старой коллекции
            if (!scooter.booking) {
              // console.log(`✅ Scooter ${scooter.id} (${scooter.addBike?.brand} ${scooter.addBike?.model}): No bookings - available`);
              return true;
            }

            const lastBookingEndDate = new Date(scooter.booking.dateEnd);
            
            const nextDayAfterBooking = new Date(lastBookingEndDate);
            nextDayAfterBooking.setDate(nextDayAfterBooking.getDate() + 1);
            
            const normalizedRequestedStart = new Date(requestedStartDate.getFullYear(), requestedStartDate.getMonth(), requestedStartDate.getDate());
            const normalizedNextDay = new Date(nextDayAfterBooking.getFullYear(), nextDayAfterBooking.getMonth(), nextDayAfterBooking.getDate());
            
            const isAvailable = normalizedRequestedStart >= normalizedNextDay;
            
            if (!isAvailable) {
              // console.log(`❌ Scooter ${scooter.id} (${scooter.addBike?.brand} ${scooter.addBike?.model}): Overlaps with existing booking (${scooter.booking.dateStart} - ${scooter.booking.dateEnd})`);
            }
            
            return isAvailable;
          });
          // console.log("ДОСТУПНЫЕ СКУТЕРЫ", availableScooters)
          // console.log("БРОИНОРОВАНИЯ", bookingsResponse)
          // console.log("БРОИНОРОВАНИЯ BOOKINGNEW", bookingNewResponse)
        }
        
        // Добавляем цены к скутерам
        const scootersWithPrices = addPricesToScooters(availableScooters, pricesResponse.data);
        
        // Кэшируем данные для использования на детальной странице
        cacheScooters(bikesResponse.data);
        cachePrices(pricesResponse.data);
        
        setScooters(scootersWithPrices);
        console.log("Полученные скутеры с ценами!!!!!!!!!!!!", scootersWithPrices);
        // console.log('✅ Available scooters loaded:', availableScooters.length, 'out of', scootersWithBookings.length, 'total scooters');
      } else {
        setError('Failed to fetch data');
      }
    } catch (err) {
      setError('Network error');
      console.error('Error fetching scooters:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleBackToSearch = () => {
    router.push('/');
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString(language === 'ru' ? 'ru-RU' : 'en-US');
  };

  // Вычисляем количество дней аренды
  const calculateRentalDays = () => {
    if (!startDate || !endDate) return 1;
    
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return Math.max(1, diffDays); // Минимум 1 день
  };

  const rentalDays = calculateRentalDays();

  const getDeliveryLocationText = (location) => {
    const locations = {
      'airport': language === 'ru' ? 'Аэропорт' : 'Airport',
      'central': language === 'ru' ? 'Центральные районы' : 'Central Areas',
      'beaches': language === 'ru' ? 'Основные пляжи' : 'Main Beaches',
      'self-pickup': language === 'ru' ? 'Сам заберу' : 'Self Pickup'
    };
    return locations[location] || location;
  };

  // Функция для определения класса скутера из addBike.class
  const getScooterClass = (bikeData) => {
    const rawClass = bikeData?.class;
    if (!rawClass) return '';
    
    const c = rawClass.toString().trim().toLowerCase();
    if (!c) return '';
    
    // Нормализация возможных вариантов к фиксированному набору
    if (c.includes('компакт') || c.includes('compact')) {
      return 'компактный';
    } else if (c.includes('сред') || c.includes('medium') || c.includes('mid')) {
      return 'средний';
    } else if (c.includes('макс') || c.includes('max') || c.includes('large') || c.includes('big')) {
      return 'макси';
    } else {
      // неизвестное значение — возвращаем как есть
      return c;
    }
  };

  // Функция фильтрации скутеров
  const applyFilters = (scootersList, currentFilters) => {
    if (!currentFilters || Object.keys(currentFilters).length === 0) {
      return scootersList;
    }

    return scootersList.filter(scooter => {
      const bikeData = scooter.addBike || {};
      
      // Фильтр по классу
      if (currentFilters.class) {
        const scooterClass = getScooterClass(bikeData);
        if (scooterClass !== currentFilters.class) {
          return false;
        }
      }
      
      // Фильтр по бренду
      if (currentFilters.brand && bikeData.brand !== currentFilters.brand) {
        return false;
      }
      
      // Фильтр по модели
      if (currentFilters.model && bikeData.model !== currentFilters.model) {
        return false;
      }
      
      // Фильтр по объему двигателя
      if (currentFilters.volume && bikeData.volume !== currentFilters.volume) {
        return false;
      }
      
      // Фильтр по цвету
      if (currentFilters.color && bikeData.color !== currentFilters.color) {
        return false;
      }
      
      return true;
    });
  };

  // Функция сортировки скутеров
  const applySorting = (scootersList, currentSort) => {
    if (!currentSort || !currentSort.field) {
      return scootersList;
    }

    return [...scootersList].sort((a, b) => {
      const bikeDataA = a.addBike || {};
      const bikeDataB = b.addBike || {};
      
      let valueA, valueB;
      
      switch (currentSort.field) {
        case 'price':
          // Используем рассчитанную цену за период аренды
          valueA = countPrice(startDate, endDate, a?.priceData?.pricePeriods) || 0;
          valueB = countPrice(startDate, endDate, b?.priceData?.pricePeriods) || 0;
          break;
        case 'volume':
          valueA = parseInt(bikeDataA.volume) || 0;
          valueB = parseInt(bikeDataB.volume) || 0;
          break;
        default:
          return 0;
      }
      
      if (currentSort.direction === 'asc') {
        return valueA - valueB;
      } else {
        return valueB - valueA;
      }
    });
  };

  // Обработчики для фильтров и сортировки
  const handleFiltersChange = (newFilters) => {
    setFilters(newFilters);
  };

  const handleSortChange = (newSort) => {
    setSort(newSort);
  };

  // Применяем фильтры и сортировку при изменении данных
  useEffect(() => {
    let result = scooters;
    
    // Применяем фильтры
    result = applyFilters(result, filters);
    
    // Применяем сортировку
    result = applySorting(result, sort);
    
    setFilteredScooters(result);
  }, [scooters, filters, sort, startDate, endDate]);

  if (loading) {
    return (
      <PageLoader 
        message={language === 'ru' ? 'Загрузка скутеров...' : 'Loading scooters...'} 
        size="large"
      />
    );
  }

  if (error) {
    return (
      <div className={styles.errorContainer}>
        <div className={styles.errorContent}>
          <div className={styles.errorIcon}>⚠️</div>
          <h2 className={styles.errorTitle}>{getTranslation(language, 'error')}</h2>
          <p className={styles.errorMessage}>{error}</p>
          <button
            onClick={fetchScooters}
            className={styles.retryButton}
          >
            {getTranslation(language, 'tryAgain')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <button
            onClick={handleBackToSearch}
            className={styles.backButton}
          >
            <ArrowLeft className={styles.backIcon} />
            {getTranslation(language, 'backToSearch')}
          </button>
          
          <h1 className={styles.title}>
            {getTranslation(language, 'availableScooters')}
          </h1>
          
          <div className={styles.scooterCount}>
            {filteredScooters.length} {getTranslation(language, 'scootersFound')}
          </div>
        </div>
      </div>

      {/* Search Summary */}
      <div className={styles.searchSummary}>
        <div className={styles.searchSummaryContent}>
          <div className={styles.searchInfo}>
            <div className={styles.searchInfoItem}>
              <Calendar className={styles.searchIcon} />
              {formatDate(startDate)} - {formatDate(endDate)} ({rentalDays} {getTranslation(language, 'days')})
            </div>
            <div className={styles.searchInfoItem}>
              <Clock className={styles.searchIcon} />
              {startTime} - {endTime}
            </div>
            <div className={styles.searchInfoItem}>
              <Truck className={styles.searchIcon} />
              {getDeliveryLocationText(deliveryLocation)}
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Sorting */}
      <ScooterFilters
        scooters={scooters}
        onFiltersChange={handleFiltersChange}
        onSortChange={handleSortChange}
        currentFilters={filters}
        currentSort={sort}
      />

      {/* Scooters Grid */}
      <div className={styles.scootersGrid}>
        {filteredScooters.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>🛵</div>
            <h3 className={styles.emptyTitle}>
              {scooters.length === 0 
                ? getTranslation(language, 'noScootersFound')
                : (language === 'ru' ? 'Нет скутеров по выбранным фильтрам' : 'No scooters match the selected filters')
              }
            </h3>
            <p className={styles.emptyMessage}>
              {scooters.length === 0 
                ? getTranslation(language, 'tryDifferentDates')
                : (language === 'ru' ? 'Попробуйте изменить фильтры или очистить их' : 'Try changing or clearing the filters')
              }
            </p>
          </div>
        ) : (
          <div className={styles.grid}>
            {filteredScooters.map((scooter) => (
              <div key={scooter.id} id={`scooter-${scooter.id}`}>
                <ScooterCard 
                  scooter={scooter} 
                  rentalDays={rentalDays}
                  startDate={startDate}
                  endDate={endDate}
                  startTime={startTime}
                  endTime={endTime}
                  deliveryLocation={deliveryLocation}
                  deliveryPrice={deliveryPrice}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}