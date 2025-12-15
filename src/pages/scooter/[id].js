import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useLanguage } from '../../contexts/LanguageContext';
import { getTranslation } from '../../locales/translations';
import { api } from '../../utils/api';
import { utmStorage } from '../../utils/utmStorage';
import { addPricesToScooters } from '../../utils/priceMatcher';
import { calculateScooterPrice, formatPrice,roundToFifty } from '../../utils/priceCalculator';
import { getCachedScooterById, getAllCachedData, isCacheValid, cacheScooters, cachePrices } from '../../utils/dataCache';
import { checkScooterAvailabilityFromForm } from '../../utils/availabilityChecker';
import { ArrowLeft, MapPin, Calendar, Clock, Truck, ChevronLeft,CreditCard, ChevronRight } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import PageLoaderScooter from '../../components/PageLoaderScooter';
import HelmetPicker from '../../components/HelmetPicker';
import BookingSuccessModal from '../../components/BookingSuccessModal';
// import LoadingSpinner from '../../components/LoadingSpinner';
import ScooterUnavailableModal from '../../components/ScooterUnavailableModal';
import styles from '../../styles/ScooterDetail.module.css';
import stylesLoad from '../../components/PlaystationBookingModal.module.css'

export default function ScooterDetailPage() {
  const { language } = useLanguage();
  const router = useRouter();
  const { id } = router.query;
  
  const [scooter, setScooter] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  
  // Форма бронирования
  const [rentalForm, setRentalForm] = useState({
    helmets: '0',
    comment: '',
    phone: '',
    email: '',
    telegramPhone: '',
    whatsappPhone: '',
    deliveryAddress: ''
  });

  // Состояние валидации
  const [validationErrors, setValidationErrors] = useState({});
  
  // Состояние модального окна успешного бронирования
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [bookingInfo, setBookingInfo] = useState(null);
  const [showLoadingAfterBooking, setShowLoadingAfterBooking] = useState(false);
  
  // Состояние для проверки доступности
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false);
  const [showUnavailableModal, setShowUnavailableModal] = useState(false);

  // Получаем параметры из URL
  const { 
    startDate, 
    endDate, 
    startTime, 
    endTime, 
    deliveryLocation, 
    deliveryPrice,
    from
  } = router.query;

  // Получаем цену и депозит из localStorage для безопасности
  const [price, setPrice] = useState(null);
  const [deposit, setDeposit] = useState(null);

  useEffect(() => {
    // console.log("ЗАПРАШИВАЕМ", router.query)
    if (id) {
      fetchScooterDetails();
    }
  }, [id]);

  // Сбрасываем индекс изображения при смене скутера
  useEffect(() => {
    setCurrentImageIndex(0);
  }, [scooter?.id]);

  // Загружаем цену и депозит из localStorage при загрузке скутера
  useEffect(() => {
    if (id) {
      const storedPrice = localStorage.getItem(`scooter_price_${id}`);
      const storedDeposit = localStorage.getItem(`scooter_deposit_${id}`);
      
      if (storedPrice) {
        setPrice(storedPrice);
      }
      if (storedDeposit) {
        setDeposit(storedDeposit);
      }
    }
  }, [id]);

  const fetchScooterDetails = async () => {
    try {
      setLoading(true);
      // console.log('🌐 Fetching fresh data from API');
      const bikeData = await api.getNeedBike(id);
      if(bikeData) {
        setScooter(bikeData.data.addBike)
        // console.log("НАЙДЕННЫЙ СКУТЕР!!!!!!!!", bikeData)
      }
    } catch (err) {
      console.error('Error fetching scooter details:', err);
    } finally {
      setLoading(false);
    }
  };

  // Вычисляем количество дней аренды
  const calculateRentalDays = () => {
    if (!startDate || !endDate) return 1;
    
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return Math.max(1, diffDays);
  };

  const rentalDays = calculateRentalDays();

  // Функция для проверки, является ли дата аренды послезавтра или позже
  const isStartDateDayAfterTomorrow = () => {
    if (!startDate) return false;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const dayAfterTomorrow = new Date(today);
    dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 2);
    
    const rentalStartDate = new Date(startDate);
    rentalStartDate.setHours(0, 0, 0, 0);
    
    // Возвращаем true, если дата аренды >= послезавтра
    return rentalStartDate >= dayAfterTomorrow;
  };

  const getColorDisplay = (color) => {
    if (!color) return 'N/A';
    
    const colorMap = {
      'blue': {
        ru: 'Синий',
        en: 'Blue'
      },
      'red': {
        ru: 'Красный',
        en: 'Red'
      },
      'green': {
        ru: 'Зеленый',
        en: 'Green'
      },
      'black': {
        ru: 'Черный',
        en: 'Black'
      },
      'white': {
        ru: 'Белый',
        en: 'White'
      },
      'yellow': {
        ru: 'Желтый',
        en: 'Yellow'
      },
      'orange': {
        ru: 'Оранжевый',
        en: 'Orange'
      },
      'purple': {
        ru: 'Фиолетовый',
        en: 'Purple'
      },
      'pink': {
        ru: 'Розовый',
        en: 'Pink'
      },
      'gray': {
        ru: 'Серый',
        en: 'Gray'
      },
      'grey': {
        ru: 'Серый',
        en: 'Grey'
      },
      'brown': {
        ru: 'Коричневый',
        en: 'Brown'
      },
      'silver': {
        ru: 'Серебряный',
        en: 'Silver'
      },
      'gold': {
        ru: 'Золотой',
        en: 'Gold'
      }
    };
    
    const normalizedColor = color.toLowerCase();
    const translation = colorMap[normalizedColor];
    
    if (translation) {
      return translation[language] || translation.ru;
    }
    
    // Если цвет не найден в мапе, возвращаем с заглавной буквы
    return color.charAt(0).toUpperCase() + color.slice(1).toLowerCase();
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString(language === 'ru' ? 'ru-RU' : 'en-US');
  };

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


  const handleImageNavigation = (direction) => {
    if (!scooter?.imageUrl || !Array.isArray(scooter.imageUrl)) {
      return;
    }
    const totalImages = scooter.imageUrl.length;
    if (direction === 'next') {
      setCurrentImageIndex((prev) => (prev + 1) % totalImages);
    } else {
      setCurrentImageIndex((prev) => (prev - 1 + totalImages) % totalImages);
    }
  };

  const handleFormChange = (field, value) => {
    setRentalForm(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Очищаем ошибку валидации для этого поля
    if (validationErrors[field]) {
      setValidationErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  // Функция валидации формы
  const validateForm = () => {
    const errors = {};
    
    // Проверяем, что заполнено хотя бы одно из полей контакта
    if (!rentalForm.telegramPhone.trim() && !rentalForm.whatsappPhone.trim()) {
      errors.contact = language === 'ru' 
        ? 'Необходимо указать номер телефона Telegram или WhatsApp' 
        : 'Please provide Telegram or WhatsApp phone number';
    }
    
    // Проверяем адрес доставки, если не выбран самовывоз
    if (deliveryLocation !== 'self-pickup' && !rentalForm.deliveryAddress.trim()) {
      errors.deliveryAddress = language === 'ru' 
        ? 'Необходимо указать адрес доставки' 
        : 'Please provide delivery address';
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleBackToScooters = () => {
    if (from) {
      // Добавляем параметр scrollTo к существующим параметрам
      const url = new URL(`/scooter${from}`, window.location.origin);
      url.searchParams.set('scrollTo', id);
      router.push(url.pathname + url.search);
    } else {
      const params = new URLSearchParams();
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);
      if (startTime) params.append('startTime', startTime);
      if (endTime) params.append('endTime', endTime);
      if (deliveryLocation) params.append('deliveryLocation', deliveryLocation);
      params.append('scrollTo', id);
      
      router.push(`/scooter?${params.toString()}`);
    }
  };

  // Функция для проверки доступности скутера
  const handleCheckAvailability = async () => {
    if (!validateForm()) {
      // console.log('❌ Form validation failed:', validationErrors);
      return;
    }
    try {
      setShowLoadingAfterBooking(true);
      setIsCheckingAvailability(true);
      console.log('🔍 Checking availability for scooter:', id);
      
      const availabilityResult = await checkScooterAvailabilityFromForm(id, {
        startDate,
        endDate,
        startTime,
        endTime
      });

      if (availabilityResult.isAvailable) {
        handleConfirmBooking()
      } else {
        setShowLoadingAfterBooking(false);
        console.log('❌ Scooter is not available:', availabilityResult.reason);
        
        // Очищаем localStorage с данными скутеров
        localStorage.removeItem('scootersData');
        console.log('🗑️ Cleared scootersData from localStorage');
        
        // Показываем модальное окно о недоступности
        setShowUnavailableModal(true);
      }

    } catch (error) {
      console.error('❌ Error checking availability:', error);
    } finally {
      setIsCheckingAvailability(false);
    }
  };

  const handleConfirmBooking = async () => {
    try {
      // Получаем utm_agent из localStorage (если есть)
      const utmAgent = utmStorage.getUtm();
      
      // Подготавливаем данные для отправки
      const bookingData = {
        scooterId: id,
        createdBy:"site",
        startDate,
        endDate,
        startTime,
        endTime,
        deliveryLocation,
        rentalAmount:  roundToFifty(price) || 0,
        deliveryAmount: deliveryCost,
        deposit,
        helmets: rentalForm.helmets,
        comment: rentalForm.comment,
        customerName: rentalForm.customerName || "Не указано",
        telegramPhone: rentalForm.telegramPhone,
        whatsappPhone: rentalForm.whatsappPhone,
        deliveryAddress: rentalForm.deliveryAddress,
        utmAgent: utmAgent || '',
      };
      
      
      // Отправляем данные на сервер
      const response = await api.createBooking(bookingData);
      
      if (response.success) {
        // console.log('✅ Booking created successfully:', response.data);
        
        // Подготавливаем информацию для модального окна
        setBookingInfo({
          itemName: `${scooter.brand} ${scooter.model}`,
          regNumber: scooter.regNumber,
          color: scooter.color,
          lang: language,
          rentalAmount: roundToFifty(price) || 0,
          deliveryAmount: deliveryCost,
          deposit: deposit,
          startDate: startDate,
          endDate: endDate,
          startTime: startTime,
          endTime: endTime,
          deliveryLocation: deliveryLocation,
          deliveryAddress: rentalForm.deliveryAddress,
          helmets: rentalForm.helmets,
          comment: rentalForm.comment,
          customerName:rentalForm.customerName,
          telegramPhone: rentalForm.telegramPhone,
          whatsappPhone: rentalForm.whatsappPhone,
        });
        setShowSuccessModal(true);
        // Показываем загрузочный экран на 1.5 секунды
        // setShowLoadingAfterBooking(true);
        
        // setTimeout(() => {
        //   setShowLoadingAfterBooking(false);
          
        //   setShowSuccessModal(true);
        // }, 1500);
      } else {
        throw new Error(response.message || 'Failed to create booking');
      }
      
    } catch (error) {
      console.error('❌ Error creating booking:', error);
      
      // Показываем ошибку пользователю
      alert(language === 'ru' 
        ? `Ошибка при создании бронирования: ${error.message}` 
        : `Error creating booking: ${error.message}`
      );
    } finally {
      setLoading(false);
    }
  };
  const handleConfirmBookingTest = () => {
    console.log("handleConfirmBookingTest");
    setShowSuccessModal(true);
    const bookingData = {
      scooterId: id,
      createdBy:"site",
      startDate,
      endDate,
      startTime,
      endTime,
      deliveryLocation,
      rentalAmount:  roundToFifty(price) || 0,
      deliveryAmount: deliveryCost,
      deposit,
      helmets: rentalForm.helmets,
      comment: rentalForm.comment,
      telegramPhone: rentalForm.telegramPhone,
      whatsappPhone: rentalForm.whatsappPhone,
      deliveryAddress: rentalForm.deliveryAddress
    };
    setBookingInfo({
      itemName: `${scooter.brand} ${scooter.model} (${scooter.numberReg})`,
      rentalAmount: roundToFifty(price) || 0,
      deposit: deposit,
      startDate: startDate,
      endDate: endDate,
      startTime: startTime,
      endTime: endTime,
      deliveryLocation: deliveryLocation,
      deliveryAddress: rentalForm.deliveryAddress,
      helmets: rentalForm.helmets,
      comment: rentalForm.comment,
      telegramPhone: rentalForm.telegramPhone,
      whatsappPhone: rentalForm.whatsappPhone,
    });

  };


  if (loading) {
    return (
      <PageLoaderScooter 
        message={language === 'ru' ? 'Загрузка скутера...' : 'Loading scooter...'} 
        size="medium"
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
          <button onClick={handleBackToScooters} className={styles.backButton}>
            {getTranslation(language, 'backToSearch')}
          </button>
        </div>
      </div>
    );
  }

  const bikeData = scooter || {};
  // const priceData = scooter.priceData || {};
  // const price = calculateScooterPrice(priceData, rentalDays);
  // const deposit = priceData.addReservation?.deposit || '3000/100$';
  // Получаем цену доставки из URL или используем значение по умолчанию
  const deliveryCost = deliveryPrice ? parseInt(deliveryPrice) : (deliveryLocation === 'self-pickup' ? 0 : 500);
  // SEO variables
  const pageTitle = scooter 
    ? `${bikeData.brand} ${bikeData.model} | ${language === 'ru' ? 'Аренда скутера' : 'Scooter Rental'} | Yellow Rental`
    : language === 'ru' 
      ? 'Скутер | Yellow Rental'
      : 'Scooter | Yellow Rental';
  
  const description = scooter 
    ? language === 'ru'
      ? `Аренда ${bikeData.brand} ${bikeData.model} на Пхукете. ${bikeData.color ? `Цвет: ${getColorDisplay(bikeData.color)}. ` : ''}Доставка по всему острову, гибкая оплата.`
      : `${bikeData.brand} ${bikeData.model} rental in Phuket. ${bikeData.color ? `Color: ${getColorDisplay(bikeData.color)}. ` : ''}Island-wide delivery, flexible payment.`
    : language === 'ru'
      ? 'Аренда скутера на Пхукете с доставкой по всему острову'
      : 'Scooter rental in Phuket with island-wide delivery';

  return (
    <div>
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
        <button onClick={handleBackToScooters} className={styles.backButton}>
          <ArrowLeft className={styles.backIcon} />
          {getTranslation(language, 'backToSearch')}
        </button>
        <h1 className={styles.title}>
          {bikeData.brand} {bikeData.model}
        </h1>
      </div>

      <div className={styles.content}>
        {/* Image Gallery - отдельно для мобильной адаптации */}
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
                      
                      {/* Image Indicators */}
                      {/* <div className={styles.imageIndicators}>
                        {bikeData.imageUrl.map((_, index) => (
                          <button
                            key={index}
                            className={`${styles.indicator} ${
                              index === currentImageIndex ? styles.indicatorActive : ''
                            }`}
                            onClick={() => setCurrentImageIndex(index)}
                            aria-label={`Go to image ${index + 1}`}
                          />
                        ))}
                      </div> */}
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

        {/* Left Column - Specifications and Description */}
        <div className={styles.leftColumn}>
          {/* Specifications */}
          <div className={styles.specifications}>
            {/* <h3 className={styles.specificationsTitle}>
              {language === 'ru' ? 'Характеристики' : 'Specifications'}
            </h3> */}
            
            <div className={styles.specificationsGrid}>
              <div className={styles.specItem}>
                <span className={styles.specLabel}>{language === 'ru' ? 'Бренд' : 'Brand'}:</span>
                <span className={styles.specValue}>{bikeData.brand}</span>
              </div>
              
              <div className={styles.specItem}>
                <span className={styles.specLabel}>{language === 'ru' ? 'Модель' : 'Model'}:</span>
                <span className={styles.specValue}>{bikeData.model}</span>
              </div>
              
              <div className={styles.specItem}>
                <span className={styles.specLabel}>{language === 'ru' ? 'Цвет' : 'Color'}:</span>
                <span className={styles.specValue}>{getColorDisplay(bikeData.color)}</span>
              </div>
              
              <div className={styles.specItem}>
                <span className={styles.specLabel}>{language === 'ru' ? 'Год' : 'Year'}:</span>
                <span className={styles.specValue}>{bikeData.year}</span>
              </div>
              
              <div className={styles.specItem}>
                <span className={styles.specLabel}>{language === 'ru' ? 'Объем двигателя' : 'Engine Volume'}:</span>
                <span className={styles.specValue}>{bikeData.volume}cc</span>
              </div>
              
              <div className={styles.specItem}>
                <span className={styles.specLabel}>{language === 'ru' ? 'Пробег' : 'Mileage'}:</span>
                <span className={styles.specValue}>{bikeData.mileageNow || 'N/A'} km</span>
              </div>
              </div>
            </div>

            {/* Description */}
            {(() => {
              const description = language === 'ru' ? bikeData.descRus : bikeData.descEng;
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

        {/* Right Column - Rental Details */}
        <div className={styles.rightColumn}>
          {/* Rental Details */}
          <div className={styles.rentalCard}>
            <h2 className={styles.rentalTitle}>
              {language === 'ru' ? 'Детали аренды' : 'Rental Details'}
            </h2>
            
            {/* Rental Period */}
            <div className={styles.rentalPeriod}>
              <div className={styles.periodItem}>
                <Calendar className={styles.periodIcon} />
                <span>{formatDate(startDate)} - {formatDate(endDate)}</span>
              </div>
              <div className={styles.periodItem}>
                <Clock className={styles.periodIcon} />
                <span>{startTime} - {endTime}</span>
              </div>
              <div className={styles.periodItem}>
                <Truck className={styles.periodIcon} />
                <span>{getDeliveryLocationText(deliveryLocation)}</span>
              </div>
            </div>

            {/* Price Summary */}
            <div className={styles.priceSummary}>
              <div className={styles.priceItem} style={{marginBottom: rentalDays>59 ? '0rem' : '0.75rem'}}>
                <span>{language === 'ru' ? 'Аренда' : 'Rental'} ({rentalDays} {language === 'ru' ? 'дней' : 'days'}):</span>
                <span className={styles.priceValue}>
                  {price ? formatPrice(price) : 'N/A'}
                </span>
              </div>
              {rentalDays>59 && <div className={styles.priceItemMontly}>
                <span>{language === 'ru' ? 'Платеж в месяц' : 'Monthly Payment'}:</span>
                <span className={styles.priceValueMontly}>
                  {(rentalDays > 59 && rentalDays < 90) ? formatPrice(price/2) : formatPrice(price/3)}
                </span>
              </div>
          }
              
              <div className={styles.priceItem}>
                <span>{language === 'ru' ? 'Депозит' : 'Deposit'}:</span>
                <span className={styles.priceValue}>{deposit}</span>
              </div>
              
              {deliveryCost > 0 && (
                <div className={styles.priceItem}>
                  <span>{language === 'ru' ? 'Доставка' : 'Delivery'}:</span>
                  <span className={styles.priceValue}>{formatPrice(deliveryCost)}</span>
                </div>
              )}
              
              <div className={styles.priceTotal}>
                <span>{language === 'ru' ? 'Итого' : 'Total'}:</span>
                <span className={styles.totalValue}>
                  {price ? (parseInt(roundToFifty(price)) + parseInt(deliveryCost)) : 'N/A'} THB
                </span>
              </div>
            </div>

            {/* Payment Information */}
            <div className={styles.paymentInfo}>
              <div className={styles.paymentInfoIcon}>
                <CreditCard className={styles.paymentIcon} />
              </div>
              <div className={styles.paymentInfoContent}>
                <h4 className={styles.paymentInfoTitle}>
                  {language === 'ru' ? 'Информация об оплате' : 'Payment Information'}
                </h4>
                <p className={styles.paymentInfoText}>
                  {isStartDateDayAfterTomorrow() 
                    ? (language === 'ru' 
                        ? 'Оплата аренды и депозита осуществляется после получения скутера. Для подтверждения бронирования нужно внести предоплату в размере 5000 рублей.'
                        : 'Payment for rental and deposit is made after receiving the scooter. To confirm the booking, you need to make a prepayment of $150.')
                    : (language === 'ru'
                        ? 'Оплата аренды и депозита осуществляется после получения скутера.'
                        : 'Payment for rental and deposit is made after receiving the scooter.')
                  }
                </p>
              </div>
            </div>

            {/* Rental Form */}
            <div className={styles.rentalForm}>
              <h3 className={styles.formTitle}>
                {language === 'ru' ? 'Дополнительная информация' : 'Additional Information'}
              </h3>
              
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>
                  {language === 'ru' ? 'Количество шлемов' : 'Number of Helmets'}:
                </label>
                <HelmetPicker
                  value={rentalForm.helmets}
                  onChange={(value) => handleFormChange('helmets', value)}
                  language={language}
                  placeholder={language === 'ru' ? 'Выбрать' : 'Choose'}
                />
              </div>
              
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>
                  {language === 'ru' ? 'Комментарий/пожелания' : 'Comments/Requests'}:
                </label>
                <textarea 
                  className={styles.formTextarea}
                  value={rentalForm.comment}
                  onChange={(e) => handleFormChange('comment', e.target.value)}
                  placeholder={language === 'ru' ? 'Ваши пожелания по аренде...' : 'Your rental requests...'}
                  rows={3}
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>
                  {language === 'ru' ? 'Ваше имя' : 'Your name'}:
                </label>
                <input 
                  type="text"
                  className={styles.formInput}
                    value={rentalForm.customerName}
                    onChange={(e) => handleFormChange('customerName', e.target.value)}
                    placeholder={language === 'ru' ? 'Как к вам обращаться?' : 'What should we call you?'}
                  />
                </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>
                  {language === 'ru' ? 'Телефон Telegram' : 'Telegram Phone'}:
                </label>
                <input 
                  type="tel"
                  className={styles.formInput}
                    value={rentalForm.telegramPhone}
                    onChange={(e) => handleFormChange('telegramPhone', e.target.value)}
                    placeholder={language === 'ru' ? '+66 XX XXX XXXX' : '+66 XX XXX XXXX'}
                  />
                </div>
                
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>
                  {language === 'ru' ? 'Телефон WhatsApp' : 'WhatsApp Phone'}:
                  </label>
                  <input
                    type="tel"
                  className={styles.formInput}
                    value={rentalForm.whatsappPhone}
                    onChange={(e) => handleFormChange('whatsappPhone', e.target.value)}
                    placeholder={language === 'ru' ? '+66 XX XXX XXXX' : '+66 XX XXX XXXX'}
                  />
                </div>
                
                {validationErrors.contact && (
                  <div className={styles.errorMessage}>
                    {validationErrors.contact}
                  </div>
                )}
              
              {deliveryLocation !== 'self-pickup' && (
                <div className={styles.formSection}>
                  <h4 className={styles.formSectionTitle}>
                    {language === 'ru' ? 'Адрес доставки' : 'Delivery Address'}
                  </h4>
                  
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>
                      {language === 'ru' ? 'Название отеля или точный адрес' : 'Hotel name or exact address'}:
                    </label>
                    <textarea
                      className={`${styles.formTextarea} ${validationErrors.deliveryAddress ? styles.formInputError : ''}`}
                      value={rentalForm.deliveryAddress}
                      onChange={(e) => handleFormChange('deliveryAddress', e.target.value)}
                      placeholder={language === 'ru' ? 'Укажите название отеля или точный адрес доставки...' : 'Enter hotel name or exact delivery address...'}
                      rows={3}
                    />
                  </div>
                  
                  {validationErrors.deliveryAddress && (
                    <div className={styles.errorMessage}>
                      {validationErrors.deliveryAddress}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Confirm Button */}
            <button 
              className={styles.confirmButton}
              onClick={handleCheckAvailability}
              disabled={loading}
            >
              {loading ? (
                <span className={styles.loadingButton}>
                  <span className={styles.spinner}></span>
                  {language === 'ru' ? 'Создание бронирования...' : 'Creating booking...'}
                </span>
              ) : (
                language === 'ru' ? 'Подтвердить бронирование' : 'Confirm Booking'
              )}
            </button>
          </div>
        </div>
      </div>
      
      {/* Загрузочный экран после бронирования */}
      {showLoadingAfterBooking && (
        <div className={stylesLoad.loadingOverlay}>
        <div className={stylesLoad.loadingContainer}>
          <div className={stylesLoad.loadingSpinner}></div>
          <p className={stylesLoad.loadingText}>
            {language === 'ru' ? 'Обрабатываем ваше бронирование...' : 'Processing your booking...'}
          </p>
        </div>
      </div>
      )}

      {/* Модальное окно успешного бронирования */}
      <BookingSuccessModal
        isOpen={showSuccessModal}
        onClose={() => {
          setShowSuccessModal(false);
          // Дополнительная логика при закрытии (если нужна)
        }}
        bookingInfo={bookingInfo}
      />

      {/* Модальное окно недоступности скутера */}
      <ScooterUnavailableModal
        isOpen={showUnavailableModal}
        onClose={() => setShowUnavailableModal(false)}
        language={language}
      />
      </div>
    </div>
  );
}