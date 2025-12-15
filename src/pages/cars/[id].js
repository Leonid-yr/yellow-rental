import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useLanguage } from '../../contexts/LanguageContext';
import { getTranslation } from '../../locales/translations';
import { api } from '../../utils/api';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import CarBookingModal from '../../components/CarBookingModal';
import PageLoader from '../../components/PageLoader';
import styles from '../../styles/EachScooter.module.css';

// Вспомогательная функция для создания slug
function createCarSlug(brand, model, color) {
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
}

// Генерация статических путей
export async function getStaticPaths() {
  try {
    // Получаем список всех автомобилей
    const cars = await api.getCars();
    console.log("Полученные автомобили:", cars);
    
    // Локали для генерации путей
    const locales = ['en', 'ru'];
    
    // Создаем пути для каждого автомобиля на КАЖДОМ языке
    const paths = cars.data.flatMap((car) => 
      locales.map((locale) => ({
        params: { 
          id: createCarSlug(car.addBike.brand, car.addBike.model, car.addBike.color)
        },
        locale, // Добавляем локаль для каждого пути
      }))
    ) || [];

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

// Получение данных для каждой страницы
export async function getStaticProps({ params, locale }) {
  try {
    // Получаем все автомобили
    const cars = await api.getCars();
    const allCars = cars.data || [];

    // Находим автомобиль по slug
    const car = allCars.find(car => {
      const slug = createCarSlug(car.addBike.brand, car.addBike.model, car.addBike.color);
      return slug === params.id;
    });

    if (!car) {
      return {
        notFound: true,
      };
    }

    // Получаем полные данные автомобиля
    const carData = await api.getNeedBike(car.id);
    
    if (!carData || !carData.data || !carData.data.addBike) {
      return {
        notFound: true,
      };
    }

    const carDetails = carData.data.addBike;
    
    // Формируем SEO мета-данные на сервере с учетом локали
    const colorText = carDetails?.color ? carDetails.color.toString() : '';
    const pageTitle = locale === 'ru' 
      ? `${carDetails.brand} ${carDetails.model}${colorText ? `, ${colorText}` : ''} - Аренда авто на Пхукете | Yellow Rental`
      : `${carDetails.brand} ${carDetails.model}${colorText ? `, ${colorText}` : ''} - Car Rental in Phuket | Yellow Rental`;
    
    const rawDescription = locale === 'ru' ? carDetails?.descRus : carDetails?.descEng;
    const description = getTextBeforeHash(rawDescription).slice(0, 300) || 
      (locale === 'ru' 
        ? `Арендуйте ${carDetails.brand} ${carDetails.model} на Пхукете. Лучшие цены, страховка, доставка.`
        : `Rent ${carDetails.brand} ${carDetails.model} in Phuket. Best prices, insurance, delivery.`);

    return {
      props: {
        car: carDetails,
        // SEO props
        seoTitle: pageTitle,
        seoDescription: description,
        locale: locale || 'ru',
      },
      revalidate: 3600, // Обновление каждые 60 минут
    };
  } catch (error) {
    console.error('Error fetching car data:', error);
    return {
      notFound: true,
    };
  }
}

export default function EachCarPage({ car: initialCar, seoTitle, seoDescription, locale: pageLocale }) {
  const { language } = useLanguage();
  const router = useRouter();
  
  // Если страница еще генерируется
  if (router.isFallback) {
    return (
      <PageLoader 
        message={language === 'ru' ? 'Загрузка автомобиля...' : 'Loading car...'} 
        size="large"
      />
    );
  }

  const [car, setCar] = useState(initialCar);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

  // Блокируем скроллинг body при открытии страницы
  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, []);

  // Сбрасываем индекс изображения при смене автомобиля
  useEffect(() => {
    setCurrentImageIndex(0);
  }, [car?.id]);

  // Функция для обновления данных (если нужно)
  const refreshCarData = async () => {
    if (!car?.id) return;
    
    try {
      setLoading(true);
      const carData = await api.getNeedBike(car.id);
      if (carData && carData.data && carData.data.addBike) {
        setCar(carData.data.addBike);
      }
    } catch (err) {
      console.error('Error refreshing car details:', err);
      setError('Failed to refresh car details');
    } finally {
      setLoading(false);
    }
  };

  const handleImageNavigation = (direction) => {
    if (!car?.imageUrl || !Array.isArray(car.imageUrl)) return;
    
    const totalImages = car.imageUrl.length;
    if (direction === 'prev') {
      setCurrentImageIndex((prev) => (prev === 0 ? totalImages - 1 : prev - 1));
    } else {
      setCurrentImageIndex((prev) => (prev === totalImages - 1 ? 0 : prev + 1));
    }
  };

  const getCarClassDisplay = (carClass) => {
    if (!carClass) return 'N/A';
    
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
      },
      'suv': {
        ru: 'SUV',
        en: 'SUV'
      },
      'sedan': {
        ru: 'Седан',
        en: 'Sedan'
      },
      'hatchback': {
        ru: 'Хэтчбек',
        en: 'Hatchback'
      }
    };
    
    const normalizedClass = carClass.toLowerCase();
    const translation = classMap[normalizedClass];
    
    if (translation) {
      return translation[language] || translation.ru;
    }
    
    return carClass.charAt(0).toUpperCase() + carClass.slice(1).toLowerCase();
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
      'violet': {
        ru: 'Фиолетовый',
        en: 'Violet'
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
    
    return color.charAt(0).toUpperCase() + color.slice(1).toLowerCase();
  };

  const handleBackToHome = () => {
    router.push('/cars');
  };

  // Если ошибка при статической генерации
  if (!car) {
    return (
      <div className={styles.errorContainer}>
        <div className={styles.errorContent}>
          <div className={styles.errorIcon}>⚠️</div>
          <h2 className={styles.errorTitle}>{getTranslation(language, 'error')}</h2>
          <p className={styles.errorMessage}>
            {language === 'ru' ? 'Автомобиль не найден' : 'Car not found'}
          </p>
          <button onClick={handleBackToHome} className={styles.backButton}>
            {language === 'ru' ? 'Вернуться на главную' : 'Back to Home'}
          </button>
        </div>
      </div>
    )
  }

  // SEO данные из props (серверные)
  const siteUrl = 'https://yellow-rental.com';
  const carSlug = createCarSlug(car.brand, car.model, car.color);
  const currentPath = `/car/${carSlug}`;
  const locale = pageLocale === 'ru' ? 'ru_RU' : 'en_US';
  const ogImage = Array.isArray(car?.imageUrl) && car.imageUrl.length > 0
    ? car.imageUrl[0]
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
        <meta property="og:image:alt" content={`${car.brand} ${car.model}`} />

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
          {language === 'ru' ? 'Вернуться к автомобилям' : 'Back to Cars'}
        </button>
        <h1 className={styles.title}>
          {car.brand} {car.model}
        </h1>
      </div>

      <div className={styles.content}>
        {/* Left Column - Images and Booking */}
        <div className={styles.leftColumn}>
          {/* Image Gallery */}
          <div className={styles.imageGallery}>
            <div className={styles.mainImage}>
              {car.imageUrl && Array.isArray(car.imageUrl) && car.imageUrl.length > 0 ? (
                <>
                  <img 
                    src={car.imageUrl[currentImageIndex]} 
                    alt={`${car.brand} ${car.model}`}
                    className={styles.mainImageImg}
                  />
                  {car.imageUrl.length > 1 && (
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
                  <span className={styles.noImageIcon}>🚗</span>
                  <span>{language === 'ru' ? 'Изображение недоступно' : 'Image not available'}</span>
                </div>
              )}
            </div>
            
            {/* Thumbnail Images */}
            {car.imageUrl && Array.isArray(car.imageUrl) && car.imageUrl.length > 1 && (
              <div className={styles.thumbnails}>
                {car.imageUrl.map((image, index) => (
                  <img
                    key={index}
                    src={image}
                    alt={`${car.brand} ${car.model} ${index + 1}`}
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
                ? 'Выберите даты и время аренды, чтобы проверить доступность этого автомобиля'
                : 'Select rental dates and time to check availability of this car'
              }
            </p>

            <button 
              className={styles.checkAvailabilityButton}
              onClick={() => setIsBookingModalOpen(true)}
            >
              {language === 'ru' ? 'Проверить доступность автомобиля' : 'Check Car Availability'}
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
                <span className={styles.specValue}>{car.brand}</span>
              </div>
              
              <div className={styles.specItem}>
                <span className={styles.specLabel}>{language === 'ru' ? 'Модель' : 'Model'}:</span>
                <span className={styles.specValue}>{car.model}</span>
              </div>
              
              <div className={styles.specItem}>
                <span className={styles.specLabel}>{language === 'ru' ? 'Цвет' : 'Color'}:</span>
                <span className={styles.specValue}>{getColorDisplay(car.color)}</span>
              </div>
              
              <div className={styles.specItem}>
                <span className={styles.specLabel}>{language === 'ru' ? 'Год' : 'Year'}:</span>
                <span className={styles.specValue}>{car.year}</span>
              </div>
              
              {/* <div className={styles.specItem}>
                <span className={styles.specLabel}>{language === 'ru' ? 'Объем двигателя' : 'Engine Volume'}:</span>
                <span className={styles.specValue}>{car.volume}cc</span>
              </div> */}
              
              {/* <div className={styles.specItem}>
                <span className={styles.specLabel}>{language === 'ru' ? 'Класс' : 'Class'}:</span>
                <span className={styles.specValue}>{getCarClassDisplay(car.class)}</span>
              </div> */}
            </div>
          </div>

          {/* Description */}
          {(() => {
            const description = language === 'ru' ? car.descRus : car.descEng;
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
      <CarBookingModal 
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        car={car}
      />
      </div>
    </div>
  );
}
