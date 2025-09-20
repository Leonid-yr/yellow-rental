import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useLanguage } from '../../contexts/LanguageContext';
import { getTranslation } from '../../locales/translations';
import { api } from '../../utils/api';
import { addPricesToScooters } from '../../utils/priceMatcher';
import { calculateScooterPrice, formatPrice,roundToFifty } from '../../utils/priceCalculator';
import { getCachedScooterById, getAllCachedData, isCacheValid, cacheScooters, cachePrices } from '../../utils/dataCache';
import { ArrowLeft, MapPin, Calendar, Clock, Truck, ChevronLeft, ChevronRight } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import PageLoader from '../../components/PageLoader';
import styles from '../../styles/ScooterDetail.module.css';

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

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString(language === 'ru' ? 'ru-RU' : 'en-US');
  };

  const getDeliveryLocationText = (location) => {
    const locations = {
      'airport': language === 'ru' ? 'Аэропорт' : 'Airport',
      'central': language === 'ru' ? 'Центральные районы' : 'Central Areas',
      'beaches': language === 'ru' ? 'Основные пляжи' : 'Main Beaches',
      'self-pickup': language === 'ru' ? 'Сам заберу' : 'Self Pickup'
    };
    return locations[location] || location;
  };

  const getScooterClass = (volume) => {
    if (!volume) return language === 'ru' ? 'Не указан' : 'Not specified';
    
    const volumeNum = parseInt(volume);
    if (volumeNum <= 125) {
      return language === 'ru' ? 'Компактный' : 'Compact';
    } else if (volumeNum <= 200) {
      return language === 'ru' ? 'Средний' : 'Medium';
    } else {
      return language === 'ru' ? 'Большой' : 'Large';
    }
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
      const url = new URL(`/scooters${from}`, window.location.origin);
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
      
      router.push(`/scooters?${params.toString()}`);
    }
  };

  const handleConfirmBooking = async () => {
    // Валидируем форму
    if (!validateForm()) {
      // console.log('❌ Form validation failed:', validationErrors);
      return;
    }
    
    try {
      setLoading(true);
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
        telegramPhone: rentalForm.telegramPhone,
        whatsappPhone: rentalForm.whatsappPhone,
        deliveryAddress: rentalForm.deliveryAddress
      };
      
      // console.log('📤 Sending booking data:', bookingData);
      
      // Отправляем данные на сервер
      const response = await api.createBooking(bookingData);
      
      if (response.success) {
        // console.log('✅ Booking created successfully:', response.data);
        
        // Показываем сообщение об успехе (можно добавить toast или модальное окно)
        alert(language === 'ru' 
          ? `Бронирование успешно создано! ID: ${response.data.bookingId}` 
          : `Booking created successfully! ID: ${response.data.bookingId}`
        );
        
        // Возвращаемся к списку скутеров
        handleBackToScooters();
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

  // Отладочная информация
  // console.log('🔍 Scooter detail debug:', {
  //   scooter,
  //   bikeData,
  //   // priceData,
  //   rentalDays,
  //   price,
  //   startDate,
  //   endDate,
  //   startTime,
  //   endTime,
  //   deliveryLocation
  // });

  return (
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

          {/* Scooter Details */}
          <div className={styles.details}>
            <h2 className={styles.detailsTitle}>
              {language === 'ru' ? 'Характеристики' : 'Specifications'}
            </h2>
            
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

        {/* Right Column - Rental Details */}
        <div className={styles.rightColumn}>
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
              <div className={styles.priceItem}>
                <span>{language === 'ru' ? 'Аренда' : 'Rental'} ({rentalDays} {language === 'ru' ? 'дней' : 'days'}):</span>
                <span className={styles.priceValue}>
                  {price ? formatPrice(price) : 'N/A'}
                </span>
              </div>
              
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

            {/* Rental Form */}
            <div className={styles.rentalForm}>
              <h3 className={styles.formTitle}>
                {language === 'ru' ? 'Дополнительная информация' : 'Additional Information'}
              </h3>
              
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>
                  {language === 'ru' ? 'Количество шлемов' : 'Number of Helmets'}:
                </label>
                <select 
                  className={styles.formSelect}
                  value={rentalForm.helmets}
                  onChange={(e) => handleFormChange('helmets', e.target.value)}
                >
                  <option value="0">{language === 'ru' ? 'Нет' : 'None'}</option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                  <option value="4">4</option>
                </select>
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
              
              {/* <div className={styles.formGroup}>
                <label className={styles.formLabel}>
                  {language === 'ru' ? 'Контактный телефон' : 'Contact Phone'}:
                </label>
                <input 
                  type="tel"
                  className={styles.formInput}
                  value={rentalForm.phone}
                  onChange={(e) => handleFormChange('phone', e.target.value)}
                  placeholder={language === 'ru' ? '+66 XX XXX XXXX' : '+66 XX XXX XXXX'}
                />
              </div> */}
              

              {/* Контактная информация */}
              <div className={styles.formSection}>
                <h4 className={styles.formSectionTitle}>
                  {language === 'ru' ? 'Контактная информация' : 'Contact Information'}
                </h4>
                <p className={styles.formHint}>
                  {language === 'ru' 
                    ? 'Укажите хотя бы один способ связи для подтверждения бронирования' 
                    : 'Please provide at least one contact method for booking confirmation'
                  }
                </p>
                
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>
                    {language === 'ru' ? 'Номер телефона Telegram' : 'Telegram Phone Number'}:
                  </label>
                  <input
                    type="tel"
                    className={`${styles.formInput} ${validationErrors.contact ? styles.formInputError : ''}`}
                    value={rentalForm.telegramPhone}
                    onChange={(e) => handleFormChange('telegramPhone', e.target.value)}
                    placeholder={language === 'ru' ? '+66 XX XXX XXXX' : '+66 XX XXX XXXX'}
                  />
                </div>
                
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>
                    {language === 'ru' ? 'Номер телефона WhatsApp' : 'WhatsApp Phone Number'}:
                  </label>
                  <input
                    type="tel"
                    className={`${styles.formInput} ${validationErrors.contact ? styles.formInputError : ''}`}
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
              </div>

              {/* Адрес доставки */}
              {/* <div className={styles.formGroup}>
                <label className={styles.formLabel}>
                  {language === 'ru' ? 'Email' : 'Email Address'}:
                </label>
                <input
                  type="email"
                  className={styles.formInput}
                  value={rentalForm.email}
                  onChange={(e) => handleFormChange('email', e.target.value)}
                  placeholder="example@email.com"
                />
              </div> */}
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
              onClick={handleConfirmBooking}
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
    </div>
  );
}
