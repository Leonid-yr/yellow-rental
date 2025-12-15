import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useLanguage } from '../../contexts/LanguageContext';
import { getTranslation } from '../../locales/translations';
import { api } from '../../utils/api';
import { addPricesToScooters } from '../../utils/priceMatcher';
import { cacheScooters, cachePrices } from '../../utils/dataCache';
import { ArrowLeft, MapPin, Calendar, Clock, Truck, CalendarCheck } from 'lucide-react';
import ScooterCard from '../../components/ScooterCard';
import ScooterFilters from '../../components/ScooterFilters';
import PageLoaderScooter from '../../components/PageLoaderScooter';
import { countPrice } from '../../utils/priceCalculator';
import styles from '../../styles/Scooters.module.css';
import Link from 'next/link';

const BRAND_STORAGE_KEY = 'yellowRentalSearchBrand';
const MODEL_STORAGE_KEY = 'yellowRentalSearchModel';
const COLOR_STORAGE_KEY = 'yellowRentalSearchColor';

// Функция для преобразования ISO даты в формат YYYY-MM-DD
const formatDateFromISO = (dateString) => {
  if (!dateString) return null;
  
  try {
    // Декодируем URL-кодированную строку
    const decoded = decodeURIComponent(dateString);
    // Создаем Date объект из ISO строки
    const date = new Date(decoded);
    
    // Проверяем валидность даты
    if (isNaN(date.getTime())) {
      return null;
    }
    
    // Преобразуем в формат YYYY-MM-DD
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    
    return `${year}-${month}-${day}`;
  } catch (error) {
    console.error('Error formatting date:', error);
    return null;
  }
};

export default function ScootersPage() {
  const { language } = useLanguage();
  const router = useRouter();
  const [scooters, setScooters] = useState([]);
  const [filteredScooters, setFilteredScooters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({});
  const [sort, setSort] = useState({});
  const [showInfo, setShowInfo] = useState(null)

  // Извлекаем параметры из URL и преобразуем даты
  const rawQuery = router.query;
  const rawStartDate = Array.isArray(rawQuery.startDate) ? rawQuery.startDate[0] : rawQuery.startDate;
  const rawEndDate = Array.isArray(rawQuery.endDate) ? rawQuery.endDate[0] : rawQuery.endDate;
  
  const startDate = formatDateFromISO(rawStartDate);
  const endDate = formatDateFromISO(rawEndDate);
  const { startTime, endTime, deliveryLocation, deliveryPrice, scrollTo, brand, model, color } = router.query;

  useEffect(() => {
    if (!router.isReady || typeof window === 'undefined') {
      return;
    }

    const queryBrand = Array.isArray(router.query.brand) ? router.query.brand[0] : router.query.brand;
    const queryModel = Array.isArray(router.query.model) ? router.query.model[0] : router.query.model;
    const queryColor = Array.isArray(router.query.color) ? router.query.color[0] : router.query.color;

    if (queryBrand) {
      localStorage.setItem(BRAND_STORAGE_KEY, queryBrand);
    }

    if (queryModel) {
      localStorage.setItem(MODEL_STORAGE_KEY, queryModel);
    }

    if (queryColor) {
      localStorage.setItem(COLOR_STORAGE_KEY, queryColor);
    }
  }, [router.isReady, router.query.brand, router.query.model, router.query.color]);

  useEffect(() => {
    // Проверяем, что мы все еще на странице scooters
    if (router.pathname !== '/scooter') {
      return;
    }

    if (startDate) {
      // Сначала проверяем localStorage на наличие актуальных данных
      const cachedData = loadScootersFromCache();
      if (cachedData) {
        console.log('✅ Загружаем данные из localStorage (параметры поиска не изменились)');
        setScooters(cachedData);
        setLoading(false);
      } else {
        console.log('🔄 Параметры поиска изменились или данных нет в кэше, загружаем из API');
        fetchScooters();
      }
      // console.log("Получаем получаем даты даты", startDate, endDate, startTime, endTime, deliveryLocation);
    }
  }, [startDate, endDate, startTime, endTime, deliveryLocation, router.pathname]);

  // Скроллинг к конкретному скутеру после загрузки данных (только один раз)
  const [hasScrolled, setHasScrolled] = useState(false);
  
  // Сбрасываем флаг при изменении scrollTo
  useEffect(() => {
    setHasScrolled(false);
  }, [scrollTo]);
  
  useEffect(() => {
    if (scrollTo && filteredScooters.length > 0 && !loading && !hasScrolled) {
      console.log(`🎯 Scrolling to scooter: ${scrollTo}`);
      setHasScrolled(true); // Помечаем, что скроллинг уже выполнен
      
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
          // scooterElement.style.boxShadow = '0 0 0 1px rgba(59, 130, 246, 0.5)';
          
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
  }, [scrollTo, filteredScooters, loading, hasScrolled]);

  // Функция для загрузки данных из localStorage
  const loadScootersFromCache = () => {
    try {
      const cachedDataString = localStorage.getItem('scootersData');
      if (!cachedDataString) {
        console.log('📝 Данных в localStorage не найдено');
        return null;
      }

      const cachedData = JSON.parse(cachedDataString);
      const cachedSearchParams = cachedData.searchParams;
      
      // Проверяем, совпадают ли параметры поиска (время доставки и возврата не учитываем)
      const currentParams = {
        startDate,
        endDate,
        deliveryLocation,
        deliveryPrice
      };

      const paramsMatch = (
        cachedSearchParams.startDate === currentParams.startDate &&
        cachedSearchParams.endDate === currentParams.endDate &&
        cachedSearchParams.deliveryLocation === currentParams.deliveryLocation &&
        cachedSearchParams.deliveryPrice === currentParams.deliveryPrice
      );

      if (!paramsMatch) {
        console.log('🔄 Параметры поиска изменились:');
        console.log('- Кэшированные:', cachedSearchParams);
        console.log('- Текущие:', currentParams);
        return null;
      }

      // Проверяем возраст кэша (не старше 30 минут)
      const cacheTime = new Date(cachedData.timestamp);
      const now = new Date();
      const cacheAge = now - cacheTime;
      const maxCacheAge = 30 * 60 * 1000; // 30 минут в миллисекундах

      if (cacheAge > maxCacheAge) {
        console.log(`⏰ Кэш устарел (${Math.round(cacheAge / 1000 / 60)} минут назад), загружаем свежие данные`);
        return null;
      }

      console.log(`✅ Кэш актуален (${Math.round(cacheAge / 1000 / 60)} минут назад), используем данные из localStorage`);
      console.log('- Количество скутеров в кэше:', cachedData.totalCount);
      
      // Восстанавливаем сортировку из кэша
      if (cachedData.sort) {
        setSort(cachedData.sort);
        console.log('✅ Сортировка восстановлена из кэша:', cachedData.sort);
      }
      
      // Восстанавливаем фильтры из кэша
      if (cachedData.filters) {
        setFilters(cachedData.filters);
        console.log('✅ Фильтры восстановлены из кэша:', cachedData.filters);
      }
      
      // Преобразуем данные обратно в формат, ожидаемый компонентом
      return cachedData.scooters.map(scooter => ({
        id: scooter.id,
        addBike: scooter.addBike,
        priceData: scooter.priceData,
        // Восстанавливаем дополнительные поля если они были
        rentalPrice: scooter.rentalPrice,
        deliveryPrice: scooter.deliveryPrice,
        deliveryLocation: scooter.deliveryLocation
      }));

    } catch (error) {
      console.error('❌ Ошибка при чтении данных из localStorage:', error);
      return null;
    }
  };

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
        const forbiddenBrands = ['Playstation', 'Suzuki', 'Mitsubishi', 'Nissan', 'Toyota'];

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
        
        // Сохраняем данные скутеров с ценами в localStorage
        try {
          const scootersDataToSave = scootersWithPrices.map(scooter => ({
            id: scooter.id,
            addBike: scooter.addBike,
            priceData: scooter.priceData,
            // Добавляем рассчитанную цену аренды за период
            rentalPrice: countPrice(startDate, endDate, scooter?.priceData?.pricePeriods) || 0,
            // Добавляем цену доставки
            deliveryPrice: deliveryPrice || 0,
            deliveryLocation: deliveryLocation || 'self-pickup'
          }));
          
          const dataToSave = {
            scooters: scootersDataToSave,
            searchParams: {
              startDate,
              endDate,
              deliveryLocation,
              deliveryPrice
            },
            sort: sort, // Сохраняем текущую сортировку
            filters: filters, // Сохраняем текущие фильтры
            timestamp: new Date().toISOString(),
            totalCount: scootersDataToSave.length
          };
          
          localStorage.setItem('scootersData', JSON.stringify(dataToSave));
          
          console.log('✅ Данные скутеров успешно сохранены в localStorage:');
          console.log('- Количество скутеров:', scootersDataToSave.length);
          console.log('- Дата и время сохранения:', new Date().toISOString());
          console.log('- Параметры поиска:', dataToSave.searchParams);
          console.log('- Полные данные:', dataToSave);
          
        } catch (localStorageError) {
          console.error('❌ Ошибка при сохранении данных в localStorage:', localStorageError);
        }
        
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

  // SEO variables
  const pageTitle = language === 'ru'
    ? 'Доступные скутеры | Yellow Rental'
    : 'Available Scooters | Yellow Rental';
  const description = language === 'ru'
    ? 'Выберите и забронируйте скутер на Пхукете. Большой выбор моделей с доставкой по всему острову.'
    : 'Choose and book a scooter in Phuket. Wide selection of models with island-wide delivery.';

  const getDeliveryLocationText = (location) => {
    const deliveryOptions = [
      { value: 'self-pickup', label: language === 'ru' ? 'Сам заберу' : 'Self Pickup' },
      { value: 'kathu', label: language === 'ru' ? 'Кату' : 'Kathu' },
      { value: 'phuket-town', label: language === 'ru' ? 'Пхукет город' : 'Phuket town' },
      { value: 'patong', label: language === 'ru' ? 'Патонг' : 'Patong' },
      { value: 'ko-kaeo', label: language === 'ru' ? 'Кох Кай' : 'Ko Kaeo' },
      { value: 'wichit', label: language === 'ru' ? 'Вичит' : 'Wichit' },
      { value: 'karon', label: language === 'ru' ? 'Карон' : 'Karon' },
      { value: 'kamala', label: language === 'ru' ? 'Камала' : 'Kamala' },
      { value: 'chalong', label: language === 'ru' ? 'Чалонг' : 'Chalong' },
      { value: 'kata', label: language === 'ru' ? 'Ката' : 'Kata' },
      { value: 'rawai', label: language === 'ru' ? 'Равай' : 'Rawai' },
      { value: 'surin', label: language === 'ru' ? 'Сурин' : 'Surin' },
      { value: 'bang-tao', label: language === 'ru' ? 'Банг Тао' : 'Bang Tao' },
      { value: 'nai-harn', label: language === 'ru' ? 'Най Харн' : 'Nai Harn' },
      { value: 'bang-tao-north', label: language === 'ru' ? 'Север Банг Тао' : 'Bang Tao North' },
      { value: 'thalang', label: language === 'ru' ? 'Таланг' : 'Thalang' },
      { value: 'pa-klok', label: language === 'ru' ? 'Паклок' : 'Pa Klok' },
      { value: 'nai-thon', label: language === 'ru' ? 'Найтон' : 'Nai Thon' },
      { value: 'airport', label: language === 'ru' ? 'Аэропорт' : 'Airport' },
      { value: 'mai-khao', label: language === 'ru' ? 'Май Кхао' : 'Mai Khao' },
      { value: 'beyond-airport', label: language === 'ru' ? 'За аэропортом' : 'Beyond the airport' }
    ];
    
    const foundOption = deliveryOptions.find(option => option.value === location);
    return foundOption ? foundOption.label : location;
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
      
      // Фильтр по бренду (нечувствительно к регистру)
      if (currentFilters.brand && bikeData.brand && 
          bikeData.brand.toLowerCase() !== currentFilters.brand.toLowerCase()) {
        return false;
      }
      
      // Фильтр по модели (нечувствительно к регистру)
      if (currentFilters.model && bikeData.model && 
          bikeData.model.toLowerCase() !== currentFilters.model.toLowerCase()) {
        return false;
      }
      
      // Фильтр по объему двигателя
      if (currentFilters.volume && bikeData.volume !== currentFilters.volume) {
        return false;
      }
      
      // Фильтр по цвету (без учета регистра)
      if (currentFilters.color && bikeData.color && 
          bikeData.color.toLowerCase() !== currentFilters.color.toLowerCase()) {
        return false;
      }
      
      return true;
    });
  };

  // Функция для определения приоритета скутера
  const getScooterPriority = (scooter) => {
    if (!brand || !model) return 0; // Нет критериев для приоритета
    
    const bikeData = scooter.addBike || {};
    const scooterBrand = bikeData.brand || '';
    const scooterModel = bikeData.model || '';
    const scooterColor = bikeData.color || '';
    
    // Нормализуем строки для сравнения (приводим к нижнему регистру)
    const normalizedBrand = brand.toLowerCase();
    const normalizedModel = model.toLowerCase();
    const normalizedColor = color ? color.toLowerCase() : '';
    const normalizedScooterBrand = scooterBrand.toLowerCase();
    const normalizedScooterModel = scooterModel.toLowerCase();
    const normalizedScooterColor = scooterColor.toLowerCase();
    
    // Точное совпадение brand, model и color (нечувствительно к регистру)
    if (normalizedScooterBrand === normalizedBrand && 
        normalizedScooterModel === normalizedModel && 
        normalizedScooterColor === normalizedColor) {
      return 3; // Высший приоритет
    }
    
    // Совпадение brand и model, но разный color (нечувствительно к регистру)
    if (normalizedScooterBrand === normalizedBrand && 
        normalizedScooterModel === normalizedModel) {
      return 2; // Средний приоритет
    }
    
    // Частичное совпадение model (нечувствительно к регистру)
    // Проверяем, что модель скутера содержится в искомой модели
    if (normalizedScooterBrand === normalizedBrand && 
        normalizedModel.includes(normalizedScooterModel)) {
      return 1; // Третий приоритет
    }
    
    return 0; // Обычный приоритет
  };

  // Функция для определения типа бейджика
  const getScooterBadge = (scooter) => {
    if (!brand || !model) return null;
    
    const bikeData = scooter.addBike || {};
    const scooterBrand = bikeData.brand || '';
    const scooterModel = bikeData.model || '';
    const scooterColor = bikeData.color || '';
    
    // Нормализуем строки для сравнения (приводим к нижнему регистру)
    const normalizedBrand = brand.toLowerCase();
    const normalizedModel = model.toLowerCase();
    const normalizedColor = color ? color.toLowerCase() : '';
    const normalizedScooterBrand = scooterBrand.toLowerCase();
    const normalizedScooterModel = scooterModel.toLowerCase();
    const normalizedScooterColor = scooterColor.toLowerCase();
    
    // Точное совпадение brand, model и color (нечувствительно к регистру)
    if (normalizedScooterBrand === normalizedBrand && 
        normalizedScooterModel === normalizedModel && 
        normalizedScooterColor === normalizedColor) {
      return 'exact'; // "Ваш выбор"
    }
    
    // Совпадение brand и model, но разный color (нечувствительно к регистру)
    if (normalizedScooterBrand === normalizedBrand && 
        normalizedScooterModel === normalizedModel) {
      return 'similar'; // "Похожий"
    }
    
    // Частичное совпадение model (нечувствительно к регистру)
    // Проверяем, что модель скутера содержится в искомой модели
    if (normalizedScooterBrand === normalizedBrand && 
        normalizedModel.includes(normalizedScooterModel)) {
      return 'similar'; // "Похожий" (третий приоритет)
    }
    
    return null;
  };
  //Функция для проверки есть или нет запрашиваемый скутер
  const checkExactMatchExists = (filScoot) => {
    if (!brand || !model) return false;
  
    // Проверяем каждый скутер в массиве
    const hasExactMatch = filScoot.some((scooter) => {
      const bikeData = scooter.addBike || {};
      const scooterBrand = bikeData.brand || '';
      const scooterModel = bikeData.model || '';
      const scooterColor = bikeData.color || '';
      
      // Нормализуем строки для сравнения
      const normalizedBrand = brand.toLowerCase();
      const normalizedModel = model.toLowerCase();
      const normalizedColor = color ? color.toLowerCase() : '';
      const normalizedScooterBrand = scooterBrand.toLowerCase();
      const normalizedScooterModel = scooterModel.toLowerCase();
      const normalizedScooterColor = scooterColor.toLowerCase();
      
      // Проверяем точное совпадение brand, model и color
      return normalizedScooterBrand === normalizedBrand && 
             normalizedScooterModel === normalizedModel && 
             normalizedScooterColor === normalizedColor;
    });
  
    return !hasExactMatch;
  };

  // Функция сортировки скутеров с приоритетом
  const applySorting = (scootersList, currentSort) => {
    let sortedList = [...scootersList];
    
    // Сначала применяем приоритетную сортировку только при первоначальной загрузке
    // (когда нет активной сортировки пользователем)
    if (!currentSort || !currentSort.field) {
      // Приоритетная сортировка: сначала точные совпадения, потом похожие, потом остальные
      sortedList.sort((a, b) => {
        const priorityA = getScooterPriority(a);
        const priorityB = getScooterPriority(b);
        
        if (priorityA !== priorityB) {
          return priorityB - priorityA; // Высший приоритет идет первым
        }
        
        // Если приоритеты одинаковые, сортируем по цене (по умолчанию)
        const priceA = countPrice(startDate, endDate, a?.priceData?.pricePeriods) || 0;
        const priceB = countPrice(startDate, endDate, b?.priceData?.pricePeriods) || 0;
        return priceA - priceB;
      });
      
      return sortedList;
    }

    // Применяем пользовательскую сортировку
    return sortedList.sort((a, b) => {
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
    console.log('✅ Фильтры обновлены:', newFilters);
    setFilters(newFilters);
  };

  const handleSortChange = (newSort) => {
    setSort(newSort);
    // Сортировка теперь сохраняется вместе с кэшем скутеров
    console.log('✅ Сортировка обновлена:', newSort);
  };

  // Сохраняем сортировку в кэш при её изменении
  useEffect(() => {
    if (scooters.length > 0 && (sort.field || Object.keys(sort).length > 0)) {
      try {
        const cachedDataString = localStorage.getItem('scootersData');
        if (cachedDataString) {
          const cachedData = JSON.parse(cachedDataString);
          const cachedSearchParams = cachedData.searchParams;
          

          const currentParams = {
            startDate,
            endDate,
            deliveryLocation,
            deliveryPrice
          };

          const paramsMatch = (
            cachedSearchParams.startDate === currentParams.startDate &&
            cachedSearchParams.endDate === currentParams.endDate &&
            cachedSearchParams.deliveryLocation === currentParams.deliveryLocation &&
            cachedSearchParams.deliveryPrice === currentParams.deliveryPrice
          );

          if (paramsMatch) {
            // Обновляем сортировку в кэше
            cachedData.sort = sort;
            localStorage.setItem('scootersData', JSON.stringify(cachedData));
            console.log('✅ Сортировка сохранена в кэш:', sort);
          }
        }
      } catch (error) {
        console.error('❌ Ошибка при сохранении сортировки в кэш:', error);
      }
    }
  }, [sort, scooters.length, startDate, endDate, deliveryLocation, deliveryPrice]);

  // Сохраняем фильтры в кэш при их изменении
  useEffect(() => {
    if (scooters.length > 0 && (Object.keys(filters).length > 0)) {
      try {
        const cachedDataString = localStorage.getItem('scootersData');
        if (cachedDataString) {
          const cachedData = JSON.parse(cachedDataString);
          const cachedSearchParams = cachedData.searchParams;
          

          const currentParams = {
            startDate,
            endDate,
            deliveryLocation,
            deliveryPrice
          };

          const paramsMatch = (
            cachedSearchParams.startDate === currentParams.startDate &&
            cachedSearchParams.endDate === currentParams.endDate &&
            cachedSearchParams.deliveryLocation === currentParams.deliveryLocation &&
            cachedSearchParams.deliveryPrice === currentParams.deliveryPrice
          );

          if (paramsMatch) {
            // Обновляем фильтры в кэше
            cachedData.filters = filters;
            localStorage.setItem('scootersData', JSON.stringify(cachedData));
            console.log('✅ Фильтры сохранены в кэш:', filters);
          }
        }
      } catch (error) {
        console.error('❌ Ошибка при сохранении фильтров в кэш:', error);
      }
    }
  }, [filters, scooters.length, startDate, endDate, deliveryLocation, deliveryPrice]);

  // Применяем фильтры и сортировку при изменении данных
  useEffect(() => {
    let result = scooters;
    
    // Применяем фильтры
    result = applyFilters(result, filters);
    
    // Применяем сортировку
    result = applySorting(result, sort);
    
    setFilteredScooters(result);
    const exactMatchExists = checkExactMatchExists(result);
    setShowInfo(exactMatchExists);
  }, [scooters, filters, sort, startDate, endDate]);

  if (loading) {
    return (
      <PageLoaderScooter 
        message={language === 'ru' ? 'Загрузка скутеров...' : 'Loading scooters...'} 
        size="medium"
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
    <div style={{background:"red"}}>
      <Head>
        <title>{pageTitle}</title>
        <meta name="description" content={description} />
        <meta name="robots" content="noindex, nofollow" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta httpEquiv="Content-Language" content={language === 'ru' ? 'ru' : 'en'} />
      </Head>
      <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <button
            onClick={handleBackToSearch}
            className={styles.backButton}
          >
            <ArrowLeft className={styles.backIcon} />
            <span className={styles.backText}>{getTranslation(language, 'backToSearch')}</span>
          </button>
          
          <h1 className={styles.title}>
            {getTranslation(language, 'availableScooters')}
          </h1>
        </div>
        
        {/* Search Results Summary */}
        <div className={styles.searchResultsSummary}>
          <div className={styles.resultsText}>
             <span className={styles.resultsCount}>{filteredScooters.length}</span> {getTranslation(language, 'scootersFound')} {language === 'ru' ? 'под условия:' : 'under conditions:'}
          </div>
        </div>
      </div>

      {/* Search Summary */}
      {/* <div className={styles.searchSummary}>
        <div className={styles.searchSummaryContent}>
          <div className={styles.searchInfo}>
            <div className={styles.searchInfoItem}>
              <CalendarCheck className={styles.searchIcon} />
              {formatDate(startDate)} - {formatDate(endDate)} ({rentalDays} {language === 'ru' ? 'дней' : 'days'})
            </div>
            <div className={styles.deliveryGroup}>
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
      </div> */}
      <div className={styles.searchSummary}>
        <div className={styles.searchSummaryContent}>
          <div className={styles.searchInfo}>
            <div className={styles.searchInfoItem}>
              {/* <CalendarCheck className={styles.searchIcon} /> */}
              {language === 'ru' ? `Срок аренды: ${formatDate(startDate)} в ${startTime} - ${formatDate(endDate)} в ${endTime}`:`Rental period: ${formatDate(startDate)} at ${startTime} - ${formatDate(endDate)} at ${endTime}` }
              {/* {formatDate(startDate)} - {formatDate(endDate)} ({rentalDays} {language === 'ru' ? 'дней' : 'days'}) */}
            </div>
            <div className={styles.deliveryGroup}>
              <div className={styles.searchInfoItem}>
                {language === 'ru' ? `Доставка: ${getDeliveryLocationText(deliveryLocation)}`: `Delivery: ${getDeliveryLocationText(deliveryLocation)}`}
              </div>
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
        {/* {showInfo && <h1>Не найдено</h1>} */}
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
                  badge={getScooterBadge(scooter)}
                />
              </div>
            ))}
          </div>
        )}
      </div>
      </div>
    </div>
  );
}