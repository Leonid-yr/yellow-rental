'use client';

import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { X, Calendar, Clock, MapPin, Phone, MessageSquare, Calculator, CreditCard, Users } from 'lucide-react';
import DatePicker from './DatePicker';
import TimePicker from './TimePicker';
import LocationPicker from './LocationPicker';
import { countPrice, formatPrice } from '../utils/priceCalculator';
import { api } from '../utils/api';
import { utmStorage } from '../utils/utmStorage';
import BookingSuccessModal from './BookingSuccessModal';
import LoadingSpinner from './LoadingSpinner';
import styles from './PlaystationBookingModal.module.css';

const PlaystationBookingModal = ({ isOpen, onClose, allPeriods }) => {
  const { language } = useLanguage();
  const [mounted, setMounted] = useState(false);
  const scrollPositionRef = useRef(0);
  const activeElementRef = useRef(null);
  
  const [step, setStep] = useState(1); // 1 - выбор дат, 2 - расчет и данные клиента
  const [isCalculating, setIsCalculating] = useState(false);
  
  const [formData, setFormData] = useState({
    startDate: null,
    endDate: null,
    startTime: '',
    endTime: '',
    deliveryLocation: '', // место доставки из выпадающего списка (для расчета цены)
    exactAddress: '', // точный адрес доставки (дополнительная информация)
    additionalGamepads: 0, // 0, 1 или 2 дополнительных геймпада
    telegramPhone: '', // номер телефона для Telegram
    whatsappPhone: '', // номер телефона для WhatsApp
    comments: ''
  });

  const [errors, setErrors] = useState({});
  const [calculatedPrice, setCalculatedPrice] = useState(null);
  const [priceDetails, setPriceDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  
  // Состояние модального окна успешного бронирования
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [bookingInfo, setBookingInfo] = useState(null);
  const [showLoadingAfterBooking, setShowLoadingAfterBooking] = useState(false);

  // Убеждаемся, что компонент смонтирован на клиенте
  useEffect(() => {
    setMounted(true);

  }, [allPeriods]);

  // Блокируем прокрутку страницы при открытии модального окна
   useEffect(() => {
    console.log("Данные модального окна:", bookingInfo);
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      document.body.style.position = 'fixed';
      document.body.style.width = '100%';
      document.body.style.height = '100%';
    } else {
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
      document.body.style.height = '';
    }

    return () => {
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
      document.body.style.height = '';
    };
  }, [isOpen]);

  // Цены доставки для каждой локации
  const deliveryPrices = {
    'self-pickup': 0,
    'kathu': 100,
    'phuket-town': 200,
    'patong': 200,
    'ko-kaeo': 200,
    'wichit': 200,
    'karon': 300,
    'kamala': 300,
    'chalong': 300,
    'kata': 400,
    'rawai': 400,
    'surin': 400,
    'bang-tao': 400,
    'nai-harn': 400,
    'bang-tao-north': 500,
    'thalang': 500,
    'pa-klok': 500,
    'nai-thon': 600,
    'airport': 600,
    'mai-khao': 600,
    'beyond-airport': 700
  };

  // Опции для выбора места
  const locationOptions = [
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

  // Используем данные PlayStation 5 из props
  const playstationData = allPeriods && allPeriods.length > 0 ? allPeriods[0] : null;

  const handleInputChange = (name, value) => {

    
    setFormData(prev => {
      const newData = {
        ...prev,
        [name]: value
      };

      
      // Если изменилось количество геймпадов и уже есть priceDetails, обновляем их
      if (name === 'additionalGamepads' && priceDetails) {
        const totalDays = priceDetails.rentalDays;
        const gamepadPrice = value * 50 * totalDays;
        const newTotalPrice = priceDetails.rentalPrice + priceDetails.deliveryPrice + gamepadPrice;
        

        
        setPriceDetails(prev => ({
          ...prev,
          additionalGamepads: value,
          gamepadPrice,
          totalPrice: newTotalPrice
        }));
      }
      
      return newData;
    });
    
    // Очищаем ошибку при изменении поля
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateStep1 = () => {
    const newErrors = {};
    
    if (!formData.startDate) {
      newErrors.startDate = language === 'ru' ? 'Выберите дату начала' : 'Select start date';
    }
    
    if (!formData.endDate) {
      newErrors.endDate = language === 'ru' ? 'Выберите дату окончания' : 'Select end date';
    }
    
    if (!formData.startTime) {
      newErrors.startTime = language === 'ru' ? 'Выберите время начала' : 'Select start time';
    }
    
    if (!formData.endTime) {
      newErrors.endTime = language === 'ru' ? 'Выберите время окончания' : 'Select end time';
    }
    
    if (!formData.deliveryLocation) {
      newErrors.deliveryLocation = language === 'ru' ? 'Выберите место получения' : 'Select pickup location';
    }

    // Проверяем срок аренды (5-90 дней)
    if (formData.startDate && formData.endDate) {
      const diffTime = Math.abs(formData.endDate - formData.startDate);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays > 90) {
        newErrors.endDate = language === 'ru' ? 'Максимальный срок аренды - 90 дней' : 'Maximum rental period is 90 days';
    }
  }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    const newErrors = {};
    
    if (!formData.exactAddress.trim()) {
      newErrors.exactAddress = language === 'ru' ? 'Введите точный адрес доставки' : 'Enter exact delivery address';
    }
    
    // Проверяем, что заполнен хотя бы один контакт
    if (!formData.telegramPhone.trim() && !formData.whatsappPhone.trim()) {
      newErrors.telegramPhone = language === 'ru' ? 'Заполните хотя бы один контакт' : 'Fill at least one contact';
      newErrors.whatsappPhone = language === 'ru' ? 'Заполните хотя бы один контакт' : 'Fill at least one contact';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const calculatePrice = async () => {
    if (!validateStep1()) {
      return;
    }

    setIsCalculating(true);

    try {
      // Проверяем наличие данных о ценах PlayStation 5
      if (!allPeriods || allPeriods.length === 0) {
        throw new Error('PlayStation price data not available');
      }

      // Рассчитываем количество дней
      const diffTime = Math.abs(formData.endDate - formData.startDate);
      const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      // Используем переданные периоды цен

      // Рассчитываем цену аренды
      const rentalPrice = countPrice(
        formData.startDate.toISOString().split('T')[0],
        formData.endDate.toISOString().split('T')[0],
        allPeriods
      );

      // Рассчитываем цену доставки
      const deliveryPrice = deliveryPrices[formData.deliveryLocation] || 0;
      
      // Рассчитываем стоимость дополнительных геймпадов (50 бат за геймпад в день)
      const gamepadPrice = formData.additionalGamepads * 50 * totalDays;
      
      
      // Общая стоимость
      const totalPrice = rentalPrice + deliveryPrice + gamepadPrice;
      const priceWithGamepads = rentalPrice + gamepadPrice

      const newPriceDetails = {
        rentalDays: totalDays,
        rentalPrice,
        deliveryPrice,
        gamepadPrice,
        totalPrice,
        priceWithGamepads,
        startDate: formData.startDate,
        endDate: formData.endDate,
        startTime: formData.startTime,
        endTime: formData.endTime,
        deliveryLocation: locationOptions.find(opt => opt.value === formData.deliveryLocation)?.label,
        additionalGamepads: formData.additionalGamepads
      };


      setPriceDetails(newPriceDetails);

      setCalculatedPrice(totalPrice);
      setStep(2);

    } catch (error) {
      console.error('❌ Error calculating price:', error);
      setErrors({ calculation: language === 'ru' ? 'Ошибка расчета цены' : 'Price calculation error' });
    } finally {
      setIsCalculating(false);
    }
  };
  const handleBookingTest = () => {
    const bookingData = {
      scooterId: '068VFpmmEcn8HV5C4B3v', 
      createdBy: "site",
      startDate: formData.startDate.toISOString(),
      endDate: formData.endDate.toISOString(),
      startTime: formData.startTime,
      endTime: formData.endTime,
      deliveryLocation: formData.deliveryLocation,
      rentalAmount: priceDetails.totalPrice,
      deliveryAmount: priceDetails.deliveryPrice,
      gamepadPrice: priceDetails.gamepadPrice,
      deposit: '5000/200$',
      helmets: formData.additionalGamepads, // Количество дополнительных геймпадов
      comment: formData.comments,
      telegramPhone: formData.telegramPhone,
      whatsappPhone: formData.whatsappPhone,
      deliveryAddress: formData.exactAddress
    };

    setBookingInfo({
      itemName: 'PlayStation 5',
      rentalAmount: priceDetails.totalPrice,
      deposit: '5000 THB/200$',
      startDate: formData.startDate,
      endDate: formData.endDate,
      startTime: formData.startTime,
      endTime: formData.endTime,
      deliveryLocation: formData.deliveryLocation,
      deliveryAddress: formData.exactAddress
    });
    setShowSuccessModal(true);
  }

  const handleBooking = async () => {
    if (!validateStep2()) {
      return;
    }

    try {
      setLoading(true);
      
      // Получаем utm_agent из localStorage (если есть)
      const utmAgent = utmStorage.getUtm();
      
      const bookingData = {
        scooterId: '068VFpmmEcn8HV5C4B3v', 
        createdBy: "site",
        startDate: formData.startDate.toISOString(),
        endDate: formData.endDate.toISOString(),
        startTime: formData.startTime,
        endTime: formData.endTime,
        deliveryLocation: formData.deliveryLocation,
        rentalAmount: priceDetails.priceWithGamepads,
        deliveryAmount: priceDetails.deliveryPrice,
        gamepadPrice: priceDetails.gamepadPrice,
        deposit: '5000/200$',
        helmets: formData.additionalGamepads,
        comment: formData.comments,
        customerName:formData.customerName,
        telegramPhone: formData.telegramPhone,
        whatsappPhone: formData.whatsappPhone,
        deliveryAddress: formData.exactAddress,
        utmAgent: utmAgent || ''
      };

      
      console.log('📤 Sending PlayStation booking data:', bookingData);
      
      // Отправляем данные на сервер
      const response = await api.createBooking(bookingData);
      
      if (response.success) {
        // console.log('✅ PlayStation booking created successfully:', response.data);
        
        // Подготавливаем информацию для модального окна
        setBookingInfo({
          itemName: 'PlayStation 5',
          regNumber: 'Любая',
          lang: language,
          rentalAmount: priceDetails.priceWithGamepads,
          deliveryAmount: priceDetails.deliveryPrice,
          deposit: '5000 THB/200$',
          startDate: formData.startDate,
          endDate: formData.endDate,
          startTime: formData.startTime,
          endTime: formData.endTime,
          deliveryLocation: formData.deliveryLocation,
          deliveryAddress: formData.exactAddress,
          helmets: formData.additionalGamepads,
          comment: formData.comments,
          customerName:formData.customerName,
          telegramPhone: formData.telegramPhone,
          whatsappPhone: formData.whatsappPhone,
        });
        
        // Показываем загрузочный экран на 1.5 секунды
        setShowLoadingAfterBooking(true);
        
        setTimeout(() => {
          setShowLoadingAfterBooking(false);
          
          // Показываем модальное окно успешного бронирования
          setShowSuccessModal(true);
        }, 1500);
      } else {
        throw new Error(response.message || 'Failed to create PlayStation booking');
      }
      
    } catch (error) {
      console.error('❌ Error creating PlayStation booking:', error);
      
      // Показываем ошибку пользователю
      alert(language === 'ru' 
        ? `Ошибка при создании бронирования: ${error.message}` 
        : `Error creating booking: ${error.message}`
      );
    } finally {
      setLoading(false);
    }
  };

  // Функция для проверки, является ли дата аренды послезавтра или позже
  const isStartDateDayAfterTomorrow = () => {
    if (!formData.startDate) return false;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const dayAfterTomorrow = new Date(today);
    dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 2);
    
    const rentalStartDate = new Date(formData.startDate);
    rentalStartDate.setHours(0, 0, 0, 0);
    
    // Возвращаем true, если дата аренды >= послезавтра
    return rentalStartDate >= dayAfterTomorrow;
  };

  const handleClose = () => {
    setFormData({
      startDate: null,
      endDate: null,
      startTime: '',
      endTime: '',
      deliveryLocation: '',
      exactAddress: '',
      additionalGamepads: 0,
      telegramPhone: '',
      whatsappPhone: '',
      comments: ''
    });
    setErrors({});
    setCalculatedPrice(null);
    setPriceDetails(null);
    setStep(1);
    onClose();
  };

  const goBack = () => {
    setStep(1);
    setErrors({});
  };

  if (!isOpen || !mounted) return null;

  const modalContent = (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.modalHeader}>
          <div className={styles.headerInfo}>
            <h2 className={styles.modalTitle}>
              {language === 'ru' ? 'Бронирование PlayStation 5' : 'PlayStation 5 Booking'}
            </h2>
            {step === 1 && (
              <p className={styles.stepIndicator}>
                {language === 'ru' ? 'Шаг 1 из 2: Выбор дат и места' : 'Step 1 of 2: Select dates and location'}
              </p>
            )}
            {step === 2 && (
              <p className={styles.stepIndicator}>
                {language === 'ru' ? 'Шаг 2 из 2: Подтверждение и оплата' : 'Step 2 of 2: Confirmation and payment'}
              </p>
            )}
          </div>
          <button className={styles.closeButton} onClick={handleClose}>
            <X className={styles.closeIcon} />
          </button>
        </div>

        {/* PlayStation Info */}
        <div className={styles.playstationInfo}>
          <div className={styles.consoleImage}>
            <img 
              src="https://firebasestorage.googleapis.com/v0/b/crm-rent-6beb0.appspot.com/o/allimages%2Fps5.jpeg?alt=media&token=a058db98-a40c-411b-b1c6-94968e7a1618"
              alt="PlayStation 5"
            />
          </div>
          <div className={styles.consoleDetails}>
            <h3 className={styles.consoleName}>Sony PlayStation 5</h3>
            <p className={styles.consoleDescription}>
              {language === 'ru' 
                ? 'Консоль, игры и 2 геймпада включены' 
                : 'Console, games and 2 controllers included'
              }
            </p>
          </div>
        </div>

        {/* Step 1: Date and Location Selection */}
        {step === 1 && (
          <div className={styles.stepContent}>
            <form className={styles.form}>
              {/* Start Date and Start Time */}
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label className={styles.label}>
                    <Calendar className={styles.labelIcon} />
                    <span>{language === 'ru' ? 'Дата получения' : 'Pickup Date'}</span>
                  </label>
                  <DatePicker
                    selected={formData.startDate}
                    onChange={(date) => handleInputChange('startDate', date)}
                    minDate={new Date()}
                    placeholderText={language === 'ru' ? 'Выберите дату' : 'Select date'}
                    otherDate={formData.endDate}
                    isStartDate={true}
                    isPlaystation={true}
                    className={errors.startDate ? styles.inputError : ''}
                  />
                  {errors.startDate && <span className={styles.errorText}>{errors.startDate}</span>}
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>
                    <Clock className={styles.labelIcon} />
                    <span>{language === 'ru' ? 'Время получения' : 'Pickup Time'}</span>
                  </label>
                  <TimePicker
                    value={formData.startTime}
                    onChange={(time) => handleInputChange('startTime', time)}
                    placeholder={language === 'ru' ? 'Выберите время' : 'Select time'}
                    className={errors.startTime ? styles.inputError : ''}
                  />
                  {errors.startTime && <span className={styles.errorText}>{errors.startTime}</span>}
                </div>
              </div>

              {/* End Date and End Time */}
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label className={styles.label}>
                    <Calendar className={styles.labelIcon} />
                    <span>{language === 'ru' ? 'Дата возврата' : 'Return Date'}</span>
                  </label>
                  <DatePicker
                    selected={formData.endDate}
                    onChange={(date) => handleInputChange('endDate', date)}
                    minDate={formData.startDate || new Date()}
                    placeholderText={language === 'ru' ? 'Выберите дату' : 'Select date'}
                    otherDate={formData.startDate}
                    isStartDate={false}
                    isPlaystation={true}
                    className={errors.endDate ? styles.inputError : ''}
                  />
                  {errors.endDate && <span className={styles.errorText}>{errors.endDate}</span>}
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>
                    <Clock className={styles.labelIcon} />
                    <span>{language === 'ru' ? 'Время возврата' : 'Return Time'}</span>
                  </label>
                  <TimePicker
                    value={formData.endTime}
                    onChange={(time) => handleInputChange('endTime', time)}
                    placeholder={language === 'ru' ? 'Выберите время' : 'Select time'}
                    className={errors.endTime ? styles.inputError : ''}
                  />
                  {errors.endTime && <span className={styles.errorText}>{errors.endTime}</span>}
                </div>
              </div>

              {/* Location Field */}
              <div className={styles.formGroup}>
                <label className={styles.label}>
                  <MapPin className={styles.labelIcon} />
                  <span>{language === 'ru' ? 'Место получения' : 'Pickup Location'}</span>
                </label>
                <LocationPicker
                  value={formData.deliveryLocation}
                  onChange={(location) => handleInputChange('deliveryLocation', location)}
                  options={locationOptions}
                  placeholder={language === 'ru' ? 'Выберите место' : 'Select location'}
                  className={errors.deliveryLocation ? styles.inputError : ''}
                />
                {errors.deliveryLocation && <span className={styles.errorText}>{errors.deliveryLocation}</span>}
              </div>

              {errors.calculation && (
                <div className={styles.errorMessage}>
                  {errors.calculation}
                </div>
              )}

              {/* Buttons */}
              <div className={styles.buttonGroup}>
                <button type="button" onClick={handleClose} className={styles.cancelButton}>
                  {language === 'ru' ? 'Отмена' : 'Cancel'}
                </button>
                <button 
                  type="button" 
                  onClick={calculatePrice}
                  disabled={isCalculating}
                  className={styles.calculateButton}
                >
                  {isCalculating ? (
                    <div className={styles.loadingContainer}>
                      <div className={styles.spinner}></div>
                      <span>{language === 'ru' ? 'Расчет...' : 'Calculating...'}</span>
                    </div>
                  ) : (
                    <>
                      <Calculator className={styles.buttonIcon} />
                      <span>{language === 'ru' ? 'Рассчитать стоимость' : 'Calculate Price'}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Step 2: Price Calculation and Customer Details */}
        {step === 2 && priceDetails && (
          <div className={styles.stepContent}>
            {/* Price Summary */}
            <div className={styles.priceSummary}>
              <h3 className={styles.priceTitle}>
                {language === 'ru' ? 'Детали аренды' : 'Rental Details'}
              </h3>
              
              <div className={styles.priceBreakdown}>
                <div className={styles.priceItem}>
                  <span className={styles.priceLabel}>
                    {language === 'ru' ? 'Аренда PlayStation 5' : 'PlayStation 5 Rental'}
                  </span>
                  <span className={styles.priceValue}>
                    {formatPrice(priceDetails.rentalPrice)}
                  </span>
                </div>
                
                <div className={styles.priceItem}>
                  <span className={styles.priceLabel}>
                    {language === 'ru' ? 'Доставка ' : 'Delivery '}
                    {priceDetails.deliveryLocation && (
                      <span className={styles.deliveryLocation}>
                        ({priceDetails.deliveryLocation})
                      </span>
                    )}
                  </span>
                  <span className={styles.priceValue}>
                    {priceDetails.deliveryPrice === 0 ? '0 THB' : formatPrice(priceDetails.deliveryPrice)}
                  </span>
                </div>
                <div className={styles.priceItem}>
                  <span className={styles.priceLabel}>
                    {language === 'ru' ? 'Депозит ' : 'Deposit '}
                  </span>
                  <span className={styles.priceValue}>
                    5000 THB/200$
                  </span>
                </div>
                
                
                {priceDetails.additionalGamepads > 0 && (
                  <div className={styles.priceItem}>
                    <span className={styles.priceLabel}>
                      {language === 'ru' ? 'Дополнительные геймпады ' : 'Additional Gamepads'} 
                      <span className={styles.deliveryLocation}>
                        ({priceDetails.additionalGamepads} {language === 'ru' ? 'шт.' : 'pcs'})
                      </span>
                    </span>
                    <span className={styles.priceValue}>
                      {formatPrice(priceDetails.gamepadPrice)}
                    </span>
                  </div>
                )}
                
                <div className={styles.priceDivider}></div>
                
                <div className={styles.priceItemTotal}>
                  <span className={styles.totalLabel}>
                    {language === 'ru' ? 'Итого' : 'Total'}
                  </span>
                  <span className={styles.totalValue}>
                    {formatPrice(priceDetails.totalPrice)}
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
                          ? 'Оплата аренды и депозита осуществляется после получения консоли. Для подтверждения бронирования нужно внести предоплату в размере 3000 рублей.'
                          : 'Payment for rental and deposit is made after receiving the console. To confirm the booking, you need to make a prepayment of $100.')
                      : (language === 'ru'
                          ? 'Оплата аренды и депозита осуществляется после получения консоли.'
                          : 'Payment for rental and deposit is made after receiving the console.')
                    }
                  </p>
                </div>
              </div>

              <div className={styles.rentalInfo}>
                <div className={styles.rentalPeriod}>
                  <span className={styles.periodLabel}>
                    {language === 'ru' ? 'Период аренды:' : 'Rental period:'}
                  </span>
                  <span className={styles.periodValue}>
                    {priceDetails.rentalDays} {language === 'ru' ? 'дней' : 'days'}
                  </span>
                </div>
                <div className={styles.rentalDates}>
                  <span className={styles.datesLabel}>
                    {language === 'ru' ? 'Даты:' : 'Dates:'}
                  </span>
                  <span className={styles.datesValue}>
                    {priceDetails.startDate.toLocaleDateString()} - {priceDetails.endDate.toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Customer Details Form */}
            <form className={styles.form}>
              {/* Дополнительные геймпады */}
              <div className={styles.formGroup}>
                <label className={styles.label}>
                  <span>{language === 'ru' ? 'Дополнительные геймпады' : 'Additional Gamepads'}</span>
                </label>
                <div className={styles.gamepadOptions}>
                  {[0, 1, 2].map((count) => (
                    <button
                      key={count}
                      type="button"
                      onClick={() => handleInputChange('additionalGamepads', count)}
                      className={`${styles.gamepadOption} ${formData.additionalGamepads === count ? styles.gamepadOptionSelected : ''}`}
                    >
                      {count === 0 
                        ? (language === 'ru' ? 'Нет' : 'None')
                        : `${count} ${language === 'ru' ? 'геймпад' : 'gamepad'}${count > 1 ? (language === 'ru' ? 'а' : 's') : ''}`
                      }
                      {count > 0 && (
                        <span className={styles.gamepadPrice}>
                          (+{count * 50} THB/день)
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Точный адрес доставки */}
              <div className={styles.formGroup}>
                <label className={styles.label}>
                  <MapPin className={styles.labelIcon} />
                  <span>{language === 'ru' ? 'Точный адрес доставки' : 'Exact Delivery Address'}</span>
                </label>
                <textarea
                  value={formData.exactAddress}
                  onChange={(e) => handleInputChange('exactAddress', e.target.value)}
                  placeholder={language === 'ru' ? 'Введите название отеля или точный адрес доставки' : 'Enter hotel name or exact delivery address'}
                  className={`${styles.textareaField} ${errors.exactAddress ? styles.inputError : ''}`}
                  rows={3}
                />
                {errors.exactAddress && <span className={styles.errorText}>{errors.exactAddress}</span>}
              </div>

              {/* Контактные данные */}
              <div className={styles.formGroup}>
                <label className={styles.label}>
                  <MessageSquare className={styles.labelIcon} />
                  <span>{language === 'ru' ? 'Контактные данные' : 'Contact Information'}</span>
                </label>
                <div className={styles.contactField}>
                    <label className={styles.contactLabel}>
                      <Users className={styles.labelIcon} style={{color:"#1a1a1a"}}></Users>
                      <span>{language === 'ru' ? 'Ваше имя' : 'Your name'}</span>
                    </label>
                    <input
                      type="text"
                      value={formData.customerName}
                      onChange={(e) => handleInputChange('customerName', e.target.value)}
                      placeholder={language === 'ru' ? 'Как к вам обращаться?' : 'What should we call you?'}
                      className={styles.inputField}
                    />
                  </div>
                <div className={styles.contactFields}>
                  {/* Telegram */}
                  <div className={styles.contactField}>
                    <label className={styles.contactLabel}>
                      <svg className={styles.messengerIcon} viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.568 8.16l-1.61 7.59c-.12.54-.44.67-.9.42l-2.49-1.84-1.2 1.15c-.13.13-.24.24-.49.24l.18-2.55 4.64-4.19c.2-.18-.04-.28-.32-.1l-5.73 3.61-2.47-.77c-.54-.17-.55-.54.11-.8l9.7-3.74c.45-.17.85.1.7.8z"/>
                      </svg>
                      <span>{language === 'ru' ? 'Telegram' : 'Telegram'}</span>
                    </label>
                    <input
                      type="tel"
                      value={formData.telegramPhone}
                      onChange={(e) => handleInputChange('telegramPhone', e.target.value)}
                      placeholder={language === 'ru' ? 'Номер телефона для Telegram' : 'Phone number for Telegram'}
                      className={`${styles.inputField} ${errors.telegramPhone ? styles.inputError : ''}`}
                    />
                    {errors.telegramPhone && <span className={styles.errorText}>{errors.telegramPhone}</span>}
                  </div>

                  {/* WhatsApp */}
                  <div className={styles.contactField}>
                    <label className={styles.contactLabel}>
                      <svg className={styles.messengerIcon} viewBox="0 0 24 24" fill="currentColor">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488"/>
                      </svg>
                      <span>{language === 'ru' ? 'WhatsApp' : 'WhatsApp'}</span>
                    </label>
                    <input
                      type="tel"
                      value={formData.whatsappPhone}
                      onChange={(e) => handleInputChange('whatsappPhone', e.target.value)}
                      placeholder={language === 'ru' ? 'Номер телефона для WhatsApp' : 'Phone number for WhatsApp'}
                      className={`${styles.inputField} ${errors.whatsappPhone ? styles.inputError : ''}`}
                    />
                    {errors.whatsappPhone && <span className={styles.errorText}>{errors.whatsappPhone}</span>}
                  </div>
                </div>
                <div className={styles.contactNote}>
                  {language === 'ru' ? 'Заполните хотя бы один контакт' : 'Fill at least one contact'}
                </div>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>
                  <MessageSquare className={styles.labelIcon} />
                  <span>{language === 'ru' ? 'Комментарии к аренде' : 'Rental Comments'}</span>
                </label>
                <textarea
                  value={formData.comments}
                  onChange={(e) => handleInputChange('comments', e.target.value)}
                  placeholder={language === 'ru' ? 'Дополнительные пожелания или информация' : 'Additional wishes or information'}
                  className={styles.textareaField}
                  rows={4}
                />
              </div>

              {/* Buttons */}
              <div className={styles.buttonGroup}>
                <button type="button" onClick={goBack} className={styles.backButton}>
                  {language === 'ru' ? 'Назад' : 'Back'}
                </button>
                <button 
                  type="button" 
                  onClick={handleBooking}
                  className={styles.bookingButton}
                  disabled={loading}
                >
                  <CreditCard className={styles.buttonIcon} />
                  <span>
                    {loading 
                      ? (language === 'ru' ? 'Создание бронирования...' : 'Creating booking...')
                      : (language === 'ru' ? 'Забронировать' : 'Book Now')
                    }
                  </span>
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
      
      {/* Загрузочный экран после бронирования */}
      {showLoadingAfterBooking && (
        <div className={styles.loadingOverlay}>
          <div className={styles.loadingContainer}>
            <div className={styles.loadingSpinner}></div>
            <p className={styles.loadingText}>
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
        }}
        bookingInfo={bookingInfo}
      />
    </div>
  );

  return createPortal(modalContent, document.body);
};

export default PlaystationBookingModal;
