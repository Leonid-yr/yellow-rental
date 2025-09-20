'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { Calendar, Clock, MapPin, Menu, X, Search } from 'lucide-react';
import DatePicker from './DatePicker';
import TimePicker from './TimePicker';
import LocationPicker from './LocationPicker';
import { useLanguage } from '../contexts/LanguageContext';
import { getTranslation } from '../locales/translations';
import LanguageSwitcher from './LanguageSwitcher';
import { api } from '../utils/api';
import Link from 'next/link';
import styles from './Header.module.css';

const Header = () => {
  const { language } = useLanguage();
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [deliveryLocation, setDeliveryLocation] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Цены доставки для каждой локации
  const deliveryPrices = {
    'self-pickup': 0,
    'kathu': 200,
    'phuket-town': 400,
    'patong': 400,
    'ko-kaeo': 400,
    'wichit': 400,
    'karon': 500,
    'kamala': 500,
    'chalong': 500,
    'kata': 600,
    'rawai': 600,
    'surin': 600,
    'bang-tao': 600,
    'nai-harn': 700,
    'bang-tao-north': 700,
    'thalang': 700,
    'pa-klok': 700,
    'nai-thon': 800,
    'airport': 1000,
    'mai-khao': 1000,
    'beyond-airport': 1200
  };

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

  // Извлекаем параметры из URL когда пользователь на странице scooters
  useEffect(() => {
    if (router.isReady && router.pathname === '/scooters') {
      const { startDate: urlStartDate, endDate: urlEndDate, startTime: urlStartTime, endTime: urlEndTime, deliveryLocation: urlDeliveryLocation } = router.query;
      
      console.log('🔍 URL parameters:', { urlStartDate, urlEndDate, urlStartTime, urlEndTime, urlDeliveryLocation });
      
      // Устанавливаем даты из URL
      if (urlStartDate) {
        // Декодируем URL-кодированную строку и создаем Date объект
        const decodedStartDate = decodeURIComponent(urlStartDate);
        const parsedStartDate = new Date(decodedStartDate);
        console.log('📅 Parsed start date:', parsedStartDate, 'Valid:', !isNaN(parsedStartDate.getTime()));
        if (!isNaN(parsedStartDate.getTime())) {
          setStartDate(parsedStartDate);
          // console.log('✅ Start date set to:', parsedStartDate);
        }
      }
      
      if (urlEndDate) {
        // Декодируем URL-кодированную строку и создаем Date объект
        const decodedEndDate = decodeURIComponent(urlEndDate);
        const parsedEndDate = new Date(decodedEndDate);
        console.log('📅 Parsed end date:', parsedEndDate, 'Valid:', !isNaN(parsedEndDate.getTime()));
        if (!isNaN(parsedEndDate.getTime())) {
          setEndDate(parsedEndDate);
          // console.log('✅ End date set to:', parsedEndDate);
        }
      }
      
      // Устанавливаем время из URL
      if (urlStartTime) {
        setStartTime(urlStartTime);
      }
      
      if (urlEndTime) {
        setEndTime(urlEndTime);
      }
      
      // Устанавливаем место доставки из URL
      if (urlDeliveryLocation) {
        setDeliveryLocation(urlDeliveryLocation);
      }
    }
  }, [router.isReady, router.pathname, router.query]);

  const isFormValid = startDate && endDate && startTime && endTime && deliveryLocation;

  const handleSearch = async () => {
    if (!isFormValid) {
      console.log('❌ Form is not valid - missing required fields');
      return;
    }

    setIsLoading(true);
    
    try {
      console.log('🔍 Starting search with filters:', {
        startDate: startDate?.toISOString(),
        endDate: endDate?.toISOString(),
        startTime,
        endTime,
        deliveryLocation
      });

      const searchParams = new URLSearchParams({
        startDate: startDate?.toISOString(),
        endDate: endDate?.toISOString(),
        startTime,
        endTime,
        deliveryLocation,
        deliveryPrice: deliveryPrices[deliveryLocation] || 0
      });

      window.location.href = `/scooters?${searchParams.toString()}`;

    } catch (error) {
      console.error('❌ Error during search:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        {/* Top Bar */}
        <div className={styles.topBar}>
          {/* Logo */}
          <Link href="/" className={styles.logoLink}>
            <div className={styles.logoContainer}>
              <img 
                src="/logo_yr.png" 
                alt="Yellow Rental Logo" 
                className={styles.logoImage}
              />
              <div className={styles.logoText}>
                <h1 className={styles.companyName}>{getTranslation(language, 'companyName')}</h1>
                <p className={styles.companySubtitle}>{getTranslation(language, 'companySubtitle')}</p>
              </div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className={styles.desktopNav}>
            <a href="#home" className={styles.navLink}>
              {getTranslation(language, 'home')}
            </a>
            <a href="#scooters" className={styles.navLink}>
              {getTranslation(language, 'scooters')}
            </a>
            <a href="#locations" className={styles.navLink}>
              {getTranslation(language, 'locations')}
            </a>
            <a href="#contact" className={styles.navLink}>
              {getTranslation(language, 'contact')}
            </a>
            <LanguageSwitcher />
          </nav>
          <button 
            className={`${styles.mobileMenuButton} ${isMenuOpen ? styles.active : ''}`}
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Меню"
          >
            <span></span>
            <span></span>
            <span></span>
          </button>

          {/* Mobile Menu Button */}
          {/* <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className={styles.mobileMenuButton}
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button> */}
        </div>

        {/* Booking Form */}
        <div className={styles.bookingForm}>
          {/* Sales Title */}
          <div className={styles.salesTitle}>
            <h2 className={styles.salesHeading}>
              {language === 'ru' ? 'Забронируйте скутер за 2 минуты' : 'Book Your Scooter in 2 Minutes'}
            </h2>
            {/* <p className={styles.salesSubtitle}>
              {language === 'ru' ? 'Быстро • Безопасно • Выгодно' : 'Fast • Safe • Affordable'}
            </p> */}
          </div>
          
          {/* Search Form */}
          <div className={styles.searchForm}>
            <div className={styles.formGrid}>
              {/* Pickup Date */}
              <div className={styles.formField}>
                <label className={styles.fieldLabel}>
                  <Calendar size={16} className={styles.labelIcon} />
                  <span>{getTranslation(language, 'pickupDate')}</span>
                </label>
                <DatePicker
                  selected={startDate}
                  onChange={(date) => setStartDate(date)}
                  minDate={new Date()}
                  className={styles.inputField}
                  placeholderText={language === 'ru' ? 'С' : 'From'}
                  otherDate={endDate}
                  isStartDate={true}
                  side="left"
                />
              </div>

              {/* Return Date */}
              <div className={styles.formField}>
                <label className={styles.fieldLabel}>
                  <Calendar size={16} className={styles.labelIcon} />
                  <span>{getTranslation(language, 'returnDate')}</span>
                </label>
                <DatePicker
                  selected={endDate}
                  onChange={(date) => setEndDate(date)}
                  minDate={startDate}
                  className={styles.inputField}
                  placeholderText={language === 'ru' ? 'По' : 'To'}
                  otherDate={startDate}
                  isStartDate={false}
                  side="right"
                />
              </div>

              {/* Pickup Time */}
              <div className={styles.formField}>
                <label className={styles.fieldLabel}>
                  <Clock size={16} className={styles.labelIcon} />
                  <span>{getTranslation(language, 'pickupTime')}</span>
                </label>
                <TimePicker
                  value={startTime}
                  onChange={setStartTime}
                  className={styles.inputField}
                  placeholder={language === 'ru' ? 'Начало' : 'Start'}
                />
              </div>

              {/* Return Time */}
              <div className={styles.formField}>
                <label className={styles.fieldLabel}>
                  <Clock size={16} className={styles.labelIcon} />
                  <span>{getTranslation(language, 'returnTime')}</span>
                </label>
                <TimePicker
                  value={endTime}
                  onChange={setEndTime}
                  className={styles.inputField}
                  placeholder={language === 'ru' ? 'Конец' : 'Finish'}
                />
              </div>

              {/* Delivery Location */}
              <div className={styles.formField}>
                <label className={styles.fieldLabel}>
                  <MapPin size={16} className={styles.labelIcon} />
                  <span>{language === 'ru' ? 'Место доставки' : 'Delivery Location'}</span>
                </label>
                <LocationPicker
                  value={deliveryLocation}
                  onChange={setDeliveryLocation}
                  options={deliveryOptions}
                  className={styles.inputField}
                  placeholder={language === 'ru' ? 'Выбрать' : 'Choose'}
                />
              </div>

              {/* Search Button */}
              <div className={styles.formField}>
                <label className={styles.hiddenLabel}>
                  <span>Search</span>
                </label>
                <button
                  onClick={handleSearch}
                  disabled={isLoading || !isFormValid}
                  className={`${styles.searchButton} ${isLoading || !isFormValid ? styles.searchButtonDisabled : ''}`}
                  title={getTranslation(language, 'findScooters')}
                >
                  {isLoading ? (
                    <div className={styles.loadingContainer}>
                      <div className={styles.spinner}></div>
                      <span className={styles.loadingText}>
                        {language === 'ru' ? 'Поиск...' : 'Searching...'}
                      </span>
                    </div>
                  ) : (
                    <Search size={20} />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className={styles.mobileMenu}>
            <nav className={styles.mobileNav}>
              <a href="#home" className={styles.mobileNavLink}>
                {getTranslation(language, 'home')}
              </a>
              <a href="#scooters" className={styles.mobileNavLink}>
                {getTranslation(language, 'scooters')}
              </a>
              <a href="#locations" className={styles.mobileNavLink}>
                {getTranslation(language, 'locations')}
              </a>
              <a href="#contact" className={styles.mobileNavLink}>
                {getTranslation(language, 'contact')}
              </a>
              <div className={styles.languageSwitcherContainer}>
                <LanguageSwitcher />
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;