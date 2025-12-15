import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useLanguage } from '../../contexts/LanguageContext';
import { getTranslation } from '../../locales/translations';
import { api } from '../../utils/api';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import BookingModal from '../../components/BookingModal';
import PageLoader from '../../components/PageLoader';
import styles from '../../styles/EachScooter.module.css';

// Функция для получения всех ID скутеров во время сборки
// Вспомогательная функция для создания slug
function createSlug(brand, model, color, bikeNumber) {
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
}

export async function getStaticPaths() {
  try {
    const scooters = await api.getBikes();
    
    // Локали для генерации путей
    const locales = ['en', 'ru'];
    
    // Фильтруем и создаем пути для КАЖДОГО языка
    const paths = scooters.data
    .filter(scooter => {
      const addBike = scooter.addBike || {};
      const excludedModels = ['Almera', 'Mirage', 'Celerio', 'Fortuner'];
      
      return addBike.addGreat === true && !excludedModels.includes(addBike.model);
    })
      .flatMap((scooter) => 
        locales.map((locale) => ({
        params: { 
          id: createSlug(
            scooter.addBike.brand, 
            scooter.addBike.model, 
            scooter.addBike.color,
            scooter.addBike.bikeNumber
          )
          },
          locale, // Добавляем локаль
        }))
      );
    return {
      paths,
      fallback: 'blocking',
    };
  } catch (error) {
    console.error('Error generating static paths:', error);
    return {
      paths: [],
      fallback: 'blocking',
    };
  }
}

// Вспомогательная функция для получения текста до хэша
function getTextBeforeHash(text) {
  if (!text) return '';
  const hashIndex = text.indexOf('#');
  return hashIndex !== -1 ? text.substring(0, hashIndex).trim() : text;
}

export async function getStaticProps({ params, locale }) {
  try {
    const scooters = await api.getBikes();
    
    // Находим скутер по slug с ТАКИМ ЖЕ фильтром
    const foundScooter = scooters.data.find(scooter => {
      const addBike = scooter.addBike || {};
      const excludedModels = ['Almera', 'Mirage', 'Celerio', 'Fortuner'];
      
      // Тот же самый фильтр что и в getStaticPaths
      const isGreat = addBike.addGreat === true;
      const isExcluded = excludedModels.includes(addBike.model);
      
      if (!isGreat || isExcluded) return false;
      
      const slug = createSlug(
        addBike.brand,
        addBike.model, 
        addBike.color,
        addBike.bikeNumber
      );
      
      return slug === params.id;
    });

    if (!foundScooter) {
      return {
        notFound: true,
      };
    }

    // Получаем полные данные
    const bikeData = await api.getNeedBike(foundScooter.id);
    
    if (!bikeData?.data?.addBike) {
      return {
        notFound: true,
      };
    }

    const scooterDetails = bikeData.data.addBike;
    
    // Формируем SEO мета-данные на сервере с учетом локали
    const colorText = scooterDetails?.color ? scooterDetails.color.toString() : '';
    const pageTitle = locale === 'ru' 
      ? `${scooterDetails.brand} ${scooterDetails.model}${colorText ? `, ${colorText}` : ''} - Аренда скутеров на Пхукете | Yellow Rental`
      : `${scooterDetails.brand} ${scooterDetails.model}${colorText ? `, ${colorText}` : ''} - Scooter Rental in Phuket | Yellow Rental`;
    
    const rawDescription = locale === 'ru' ? scooterDetails?.descRus : scooterDetails?.descEng;
    const description = getTextBeforeHash(rawDescription).slice(0, 300) || 
      (locale === 'ru' 
        ? `Арендуйте ${scooterDetails.brand} ${scooterDetails.model} на Пхукете. Лучшие цены, страховка, доставка.`
        : `Rent ${scooterDetails.brand} ${scooterDetails.model} in Phuket. Best prices, insurance, delivery.`);

    return {
      props: {
        scooter: scooterDetails,
        // SEO props
        seoTitle: pageTitle,
        seoDescription: description,
        locale: locale || 'ru',
      },
      revalidate: 60,
    };
  } catch (error) {
    console.error('Error fetching scooter data:', error);
    return {
      notFound: true,
    };
  }
}

export default function EachScooterPage({ scooter: initialScooter, seoTitle, seoDescription, locale: pageLocale }) {
  const { language } = useLanguage();
  const router = useRouter();
  
  // Если страница еще не сгенерирована, fallback покажет загрузку
  if (router.isFallback) {
    return (
      <PageLoader 
        message={language === 'ru' ? 'Загрузка скутера...' : 'Loading scooter...'} 
        size="large"
      />
    );
  }

  const [scooter, setScooter] = useState(initialScooter);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

  // Обновляем данные при изменении языка (если нужно)
  useEffect(() => {
    if (initialScooter) {
      setScooter(initialScooter);
    }
  }, [initialScooter]);

  // Функция для обновления данных (если нужно обновить без перезагрузки страницы)
  const refreshScooterData = async () => {
    if (!scooter?.id) return;
    
    try {
      setLoading(true);
      const bikeData = await api.getNeedBike(scooter.id);
      if (bikeData && bikeData.data && bikeData.data.addBike) {
        setScooter(bikeData.data.addBike);
      }
    } catch (err) {
      console.error('Error refreshing scooter details:', err);
      setError('Failed to refresh scooter details');
    } finally {
      setLoading(false);
    }
  };

  // Сбрасываем индекс изображения при смене скутера
  useEffect(() => {
    setCurrentImageIndex(0);
  }, [scooter?.id]);

  const handleImageNavigation = (direction) => {
    if (!scooter?.imageUrl || !Array.isArray(scooter.imageUrl)) return;
    
    const totalImages = scooter.imageUrl.length;
    if (direction === 'prev') {
      setCurrentImageIndex((prev) => (prev === 0 ? totalImages - 1 : prev - 1));
    } else {
      setCurrentImageIndex((prev) => (prev === totalImages - 1 ? 0 : prev + 1));
    }
  };

  const getScooterClassDisplay = (scooterClass) => {
    if (!scooterClass) return 'N/A';
    
    const classMap = {
      'компактный': {
        ru: 'Компактный',
        en: 'Compact'
      },
      'средний': {
        ru: 'Средний',
        en: 'Medium'
      },
      'макси': {
        ru: 'Макси',
        en: 'Maxi'
      }
    };
    
    const normalizedClass = scooterClass.toLowerCase();
    const translation = classMap[normalizedClass];
    
    if (translation) {
      return translation[language] || translation.ru;
    }
    
    // Если класс не найден в мапе, возвращаем с заглавной буквы
    return scooterClass.charAt(0).toUpperCase() + scooterClass.slice(1).toLowerCase();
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

  const handleBackToHome = () => {
    router.push('/scooters');
  };

  // Если ошибка при статической генерации
  if (!scooter) {
    return (
      <div className={styles.errorContainer}>
        <div className={styles.errorContent}>
          <div className={styles.errorIcon}>⚠️</div>
          <h2 className={styles.errorTitle}>{getTranslation(language, 'error')}</h2>
          <p className={styles.errorMessage}>
            {language === 'ru' ? 'Скутер не найден' : 'Scooter not found'}
          </p>
          <button onClick={handleBackToHome} className={styles.backButton}>
            {language === 'ru' ? 'Вернуться на главную' : 'Back to Home'}
          </button>
        </div>
      </div>
    );
  }

  // SEO данные из props (серверные)
  const siteUrl = 'https://yellow-rental.com';
  const scooterSlug = createSlug(scooter.brand, scooter.model, scooter.color, scooter.bikeNumber);
  const currentPath = `/scooters/${scooterSlug}`;
  const locale = pageLocale === 'ru' ? 'ru_RU' : 'en_US';
  const ogImage = Array.isArray(scooter?.imageUrl) && scooter.imageUrl.length > 0
    ? scooter.imageUrl[0]
    : `${siteUrl}/og-image.jpg`;

  return (
    <div>
      <Head>
        <title>{seoTitle}</title>
        <meta name="description" content={seoDescription} />
        <meta name="robots" content="index, follow" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta httpEquiv="Content-Language" content={pageLocale} />

        {/* hreflang теги для альтернативных языков */}
        <link rel="alternate" hrefLang="ru" href={`${siteUrl}${currentPath}`} />
        <link rel="alternate" hrefLang="en" href={`${siteUrl}/en${currentPath}`} />
        <link rel="alternate" hrefLang="x-default" href={`${siteUrl}${currentPath}`} />

        {/* Canonical URL */}
        <link rel="canonical" href={`${siteUrl}${currentPath}`} />

        <meta property="og:type" content="article" />
        <meta property="og:title" content={seoTitle} />
        <meta property="og:description" content={seoDescription} />
        <meta property="og:url" content={`${siteUrl}${currentPath}`} />
        <meta property="og:site_name" content="Yellow ride rental co.,ltd" />
        <meta property="og:locale" content={locale} />
        <meta property="og:locale:alternate" content={pageLocale === 'ru' ? 'en_US' : 'ru_RU'} />
        <meta property="og:image" content={ogImage} />
        <meta property="og:image:alt" content={`${scooter.brand} ${scooter.model}`} />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={seoTitle} />
        <meta name="twitter:description" content={seoDescription} />
        <meta name="twitter:image" content={ogImage} />

        <meta name="theme-color" content="#14b8a6" />
      </Head>

      <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <button onClick={handleBackToHome} className={styles.backButton}>
          <ArrowLeft className={styles.backIcon} />
          {language === 'ru' ? 'Вернуться к скутерам' : 'Back to Scooters'}
        </button>
        <h1 className={styles.title}>
          {scooter.brand} {scooter.model}
        </h1>
      </div>

      <div className={styles.content}>
        {/* Left Column - Images and Booking */}
        <div className={styles.leftColumn}>
          {/* Image Gallery */}
          <div className={styles.imageGallery}>
            <div className={styles.mainImage}>
              {scooter.imageUrl && Array.isArray(scooter.imageUrl) && scooter.imageUrl.length > 0 ? (
                <>
                  <img 
                    src={scooter.imageUrl[currentImageIndex]} 
                    alt={`${scooter.brand} ${scooter.model}`}
                    className={styles.mainImageImg}
                  />
                  {scooter.imageUrl.length > 1 && (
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
            {scooter.imageUrl && Array.isArray(scooter.imageUrl) && scooter.imageUrl.length > 1 && (
              <div className={styles.thumbnails}>
                {scooter.imageUrl.map((image, index) => (
                  <img
                    key={index}
                    src={image}
                    alt={`${scooter.brand} ${scooter.model} ${index + 1}`}
                    className={`${styles.thumbnail} ${index === currentImageIndex ? styles.thumbnailActive : ''}`}
                    onClick={() => setCurrentImageIndex(index)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Booking Section */}
          <div className={styles.bookingSection}>
            <p className={styles.bookingDescription}>
              {language === 'ru' 
                ? 'Выберите даты и время аренды, чтобы проверить доступность этого скутера'
                : 'Select rental dates and time to check availability of this scooter'
              }
            </p>

            <button 
              className={styles.checkAvailabilityButton}
              onClick={() => setIsBookingModalOpen(true)}
            >
              {language === 'ru' ? 'Проверить доступность скутера' : 'Check Scooter Availability'}
            </button>
          </div>
        </div>

        {/* Right Column - Specifications and Description */}
        <div className={styles.rightColumn}>
          {/* Specifications */}
          <div className={styles.specifications}>
            {/* <h3 className={styles.specificationsTitle}>
              {language === 'ru' ? 'Характеристики' : 'Specifications'}
            </h3> */}
            
            <div className={styles.specificationsGrid}>
              <div className={styles.specItem}>
                <span className={styles.specLabel}>{language === 'ru' ? 'Бренд' : 'Brand'}:</span>
                <span className={styles.specValue}>{scooter.brand}</span>
              </div>
              
              <div className={styles.specItem}>
                <span className={styles.specLabel}>{language === 'ru' ? 'Модель' : 'Model'}:</span>
                <span className={styles.specValue}>{scooter.model}</span>
              </div>
              
              <div className={styles.specItem}>
                <span className={styles.specLabel}>{language === 'ru' ? 'Цвет' : 'Color'}:</span>
                <span className={styles.specValue}>{getColorDisplay(scooter.color)}</span>
              </div>
              
              <div className={styles.specItem}>
                <span className={styles.specLabel}>{language === 'ru' ? 'Год' : 'Year'}:</span>
                <span className={styles.specValue}>{scooter.year}</span>
              </div>
              
              <div className={styles.specItem}>
                <span className={styles.specLabel}>{language === 'ru' ? 'Объем двигателя' : 'Engine Volume'}:</span>
                <span className={styles.specValue}>{scooter.volume}cc</span>
              </div>
              
              <div className={styles.specItem}>
                <span className={styles.specLabel}>{language === 'ru' ? 'Класс' : 'Class'}:</span>
                <span className={styles.specValue}>{getScooterClassDisplay(scooter.class)}</span>
              </div>
            </div>
          </div>

          {/* Description */}
          {(() => {
            const description = language === 'ru' ? scooter.descRus : scooter.descEng;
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
  
      {/* Booking Modal */}
      <BookingModal 
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        scooter={scooter}
      />
    </div>
    </div>
  );
}