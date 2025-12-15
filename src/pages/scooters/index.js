import { useState, useEffect } from 'react';
import Head from 'next/head';
// import Header from '../components/Header';
// import ScooterCard from '../components/ScooterCard';
import HomeScooterCard from '../../components/HomeScooterCard';
import PageLoader from '../../components/PageLoader';
import { useLanguage } from '../../contexts/LanguageContext';
import { getTranslation } from '../../locales/translations';
import { api } from '../../utils/api';
import { utmStorage } from '../../utils/utmStorage';
import styles from '../index.module.css';

import { 
  MapPin, 
  Star, 
  Shield, 
  Zap, 
  Users, 
  Award,
  Phone,
  Mail,
  Clock,
  Navigation
} from 'lucide-react';

// Серверная генерация мета-данных
export async function getStaticProps({ locale }) {
  // Формируем SEO мета-данные на сервере с учетом локали
  const pageTitle = locale === 'ru' 
    ? 'Аренда байка на Пхукете - Yellow Rental | Прокат мотоциклов и скутеров'
    : 'Bike Rental in Phuket - Yellow Rental | Motorcycle & Scooter Rental';
  
  const description = locale === 'ru' 
    ? 'Аренда байка на Пхукете от Yellow Rental. Широкий выбор мотоциклов и скутеров. Без залога, доставка по всему острову, лучшие цены. Бронируйте онлайн!'
    : 'Bike rental in Phuket from Yellow Rental. Wide selection of motorcycles and scooters. No deposit, island-wide delivery, best prices. Book online!';

  const keywords = locale === 'ru'
    ? 'аренда байка на пхукете, аренда байка пхукет, аренда мотоцикла пхукет, прокат байка пхукет, аренда скутера пхукет, аренда мопеда пхукет, мотоцикл в аренду пхукет'
    : 'bike rental phuket, motorcycle rental phuket, scooter rental phuket, moped rental phuket, bike hire phuket, motorbike rental phuket';

  return {
    props: {
      // SEO props
      seoTitle: pageTitle,
      seoDescription: description,
      seoKeywords: keywords,
      locale: locale || 'ru',
    },
    revalidate: 3600, // ISR - обновление каждые 60 минут
  };
}

export default function Home({ seoTitle, seoDescription, seoKeywords, locale: pageLocale }) {
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState('featured');
  const [scooters, setScooters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [utmCleared, setUtmCleared] = useState(false);

  // Функция для очистки UTM метки
  const handleClearUtm = () => {
    utmStorage.clearUtm();
    setUtmCleared(true);
    console.log('🎯 UTM agent cleared from localStorage');
    setTimeout(() => setUtmCleared(false), 2000); // Сброс состояния через 2 секунды
  };

  // Функция для получения уникальных скутеров по brand+model
  const fetchUniqueScooters = async () => {
    try {
      setLoading(true);
      const response = await api.getBikes();
      
      if (response.success) {
        const bikes = response.data;
        
        // Фильтруем скутеры с валидными данными
        const validScooters = bikes
        .filter(item => 
          item.addBike &&
          item.addBike.brand &&
          item.addBike.model &&
          item.addBike.addGreat &&
          !['Playstation', 'Suzuki', 'Nissan', 'Mitsubishi', 'Toyota'].includes(item.addBike.brand.trim())
        )
        .sort((a, b) => b.addBike.gold - a.addBike.gold);
                
        setScooters(validScooters);
        console.log('✅ Unique scooters loaded:', validScooters);
      } else {
        setError('Failed to fetch scooters');
      }
    } catch (err) {
      setError('Network error');
      console.error('Error fetching scooters:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUniqueScooters();
    // Check and save utm_agent from URL
    utmStorage.checkAndSaveFromUrl();
    
    // Выводим UTM метку в консоль при загрузке страницы
    const currentUtm = utmStorage.getUtm();
    if (currentUtm) {
      console.log('🎯 Current UTM agent:', currentUtm);
    } else {
      console.log('🎯 No UTM agent found');
    }

  }, []);

  
  const locations = [
    {
      name: 'Patong Beach',
      address: 'Patong, Kathu, Phuket',
      hours: '6:00 AM - 10:00 PM',
      phone: '+66 76 123 456',
      rating: 4.9
    },
    {
      name: 'Kata Beach',
      address: 'Kata, Karon, Phuket',
      hours: '6:00 AM - 10:00 PM',
      phone: '+66 76 123 457',
      rating: 4.8
    },
    {
      name: 'Phuket Town',
      address: 'Phuket Town Center',
      hours: '7:00 AM - 9:00 PM',
      phone: '+66 76 123 458',
      rating: 4.7
    }
  ];

  return (
    <>
     <Head>
  {/* SEO данные из props (серверные) */}
  <title>{seoTitle}</title>
  <meta name="description" content={seoDescription} />
  <meta name="keywords" content={seoKeywords} />
  <meta name="robots" content="index, follow" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta httpEquiv="Content-Language" content={pageLocale} />

  {/* hreflang теги для альтернативных языков */}
  <link rel="alternate" hrefLang="ru" href="https://yellow-rental.com/scooters" />
  <link rel="alternate" hrefLang="en" href="https://yellow-rental.com/en/scooters" />
  <link rel="alternate" hrefLang="x-default" href="https://yellow-rental.com/scooters" />

  {/* Canonical URL */}
  <link rel="canonical" href={pageLocale === 'ru' ? 'https://yellow-rental.com/scooters' : `https://yellow-rental.com/${pageLocale}/scooters`} />

  {/* Open Graph */}
  <meta property="og:type" content="website" />
  <meta property="og:title" content={seoTitle} />
  <meta property="og:description" content={seoDescription} />
  <meta property="og:url" content={pageLocale === 'ru' ? 'https://yellow-rental.com/scooters' : `https://yellow-rental.com/${pageLocale}/scooters`} />
  <meta property="og:site_name" content="Yellow Ride Rental co.,ltd" />
  <meta property="og:locale" content={pageLocale === 'ru' ? 'ru_RU' : 'en_US'} />
  <meta property="og:locale:alternate" content={pageLocale === 'ru' ? 'en_US' : 'ru_RU'} />
  <meta property="og:image" content="https://yellow-rental.com/og-image.jpg" />
  <meta property="og:image:alt" content={pageLocale === 'ru' ? 'Аренда байка на Пхукете' : 'Bike rental in Phuket'} />

  {/* Twitter */}
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content={seoTitle} />
  <meta name="twitter:description" content={seoDescription} />
  <meta name="twitter:image" content="https://yellow-rental.com/og-image.jpg" />
  <meta name="author" content="Yellow Rental" />
  
  {/* Additional SEO Meta Tags */}
  <meta name="geo.region" content="TH-83" />
  <meta name="geo.placename" content="Phuket, Thailand" />
  <meta name="geo.position" content="7.903194;98.355639" />
  <meta name="ICBM" content="7.903194;98.355639" />
  
  {/* Structured Data - Organization */}
  <script
    type="application/ld+json"
    dangerouslySetInnerHTML={{
      __html: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Organization",
        "name": "Yellow Ride Rental co.,ltd",
        "url": "https://yellow-rental.com",
        "logo": "https://yellow-rental.com/logo_yr.jpg",
        "description": language === 'ru' 
          ? "Аренда байка на Пхукете. Прокат мотоциклов и скутеров от Yellow Rental"
          : "Bike rental in Phuket. Motorcycle and scooter rental from Yellow Rental",
        "address": {
          "@type": "PostalAddress",
          "streetAddress": "No. 18/75, Village No.1",
          "addressLocality": "Kathu District",
          "addressRegion": "Phuket",
          "postalCode": "83000",
          "addressCountry": "TH"
        },
        "contactPoint": {
          "@type": "ContactPoint",
          "telephone": "+66-91-795-7833",
          "contactType": "customer service",
          "availableLanguage": ["English", "Russian", "Thai"]
        },
      })
    }}
  />
  
  {/* Structured Data - Local Business */}
  <script
    type="application/ld+json"
    dangerouslySetInnerHTML={{
      __html: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "LocalBusiness",
        "name": "Yellow Ride Rental co.,ltd",
        "image": "https://yellow-rental.com/logo_yr.jpg",
        "description": language === 'ru' 
          ? "Аренда байка на Пхукете. Широкий выбор мотоциклов и скутеров. Без залога паспорта, доставка по всему острову, лучшие цены."
          : "Bike rental in Phuket. Wide selection of motorcycles and scooters. No passport deposit, island-wide delivery, best prices.",
        "url": "https://yellow-rental.com",
        "telephone": "+66-91-795-7833",
        "address": {
          "@type": "PostalAddress",
          "streetAddress": "No. 18/75, Village No.1",
          "addressLocality": "Kathu District",
          "addressRegion": "Phuket",
          "postalCode": "83000",
          "addressCountry": "TH"
        },
        "geo": {
          "@type": "GeoCoordinates",
          "latitude": 7.903194434511937,
          "longitude": 98.35563993773822
        },
        "openingHours": "Mo-Su 09:00-19:00",
        "priceRange": "$",
        "aggregateRating": {
          "@type": "AggregateRating",
          "ratingValue": "4.98",
          "reviewCount": "230"
        }
      })
    }}
  />
  
  {/* Structured Data - Service */}
  <script
    type="application/ld+json"
    dangerouslySetInnerHTML={{
      __html: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Service",
        "name": language === 'ru' 
          ? "Аренда байка на Пхукете"
          : "Bike Rental in Phuket",
        "description": language === 'ru' 
          ? "Аренда байка на Пхукете. Прокат мотоциклов и скутеров с доставкой по всему острову"
          : "Bike rental in Phuket. Motorcycle and scooter rental with island-wide delivery",
        "provider": {
          "@type": "Organization",
          "name": "Yellow Ride Rental co.,ltd",
          "url": "https://yellow-rental.com"
        },
        "areaServed": {
          "@type": "Place",
          "name": "Phuket, Thailand"
        },
        "serviceType": language === 'ru' 
          ? "Аренда байка"
          : "Bike Rental",
        "offers": {
          "@type": "Offer",
          "description": language === 'ru' 
              ? "Лучшие цены на аренду байка на Пхукете"
            : "Best prices for bike rental in Phuket",
          "priceCurrency": "THB",
          "availability": "https://schema.org/InStock"
        }
      })
    }}
  />
  
  {/* Structured Data - BreadcrumbList */}
  <script
    type="application/ld+json"
    dangerouslySetInnerHTML={{
      __html: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
          {
            "@type": "ListItem",
            "position": 1,
            "name": language === 'ru' ? "Главная" : "Home",
            "item": "https://yellow-rental.com"
          },
          {
            "@type": "ListItem",
            "position": 2,
            "name": language === 'ru' ? "Аренда байка на Пхукете" : "Bike Rental in Phuket",
            "item": pageLocale === 'ru' ? "https://yellow-rental.com/scooters" : `https://yellow-rental.com/${pageLocale}/scooters`
          }
        ]
      })
    }}
  />
</Head>
      
      <div className={styles.container}>
      {/* Scooters Section */}
      <section id="scooters-section" className={`${styles.section} ${styles.sectionGray}`}>
        <div className={styles.sectionContent}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>
              {getTranslation(language, 'premiumScootersTitle')}
            </h2>
            <p className={styles.sectionSubtitle}>
              {getTranslation(language, 'premiumScootersSubtitle')}
            </p>
            
            {/* UTM Clear Button */}
            {/* <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'center' }}>
              <button 
                onClick={handleClearUtm}
                style={{
                  padding: '0.5rem 1rem',
                  backgroundColor: utmCleared ? '#16a34a' : '#ef4444',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.5rem',
                  cursor: 'pointer',
                  fontSize: '0.875rem',
                  fontWeight: '600',
                  transition: 'all 0.2s ease',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                }}
                onMouseOver={(e) => {
                  if (!utmCleared) {
                    e.target.style.backgroundColor = '#dc2626';
                  }
                }}
                onMouseOut={(e) => {
                  if (!utmCleared) {
                    e.target.style.backgroundColor = '#ef4444';
                  }
                }}
              >
                {utmCleared 
                  ? (language === 'ru' ? '✅ UTM очищен!' : '✅ UTM cleared!')
                  : (language === 'ru' ? '🗑️ Очистить UTM метку' : '🗑️ Clear UTM tag')
                }
              </button>
            </div> */}
          </div>
          
          {/* Scooters Container */}
          <div className={styles.scootersContainer}>
            {loading ? (
              <PageLoader 
                message={language === 'ru' ? 'Загрузка скутеров...' : 'Loading scooters...'} 
                size="medium"
              />
            ) : error ? (
              <div className={styles.errorContainer}>
                <div className={styles.errorMessage}>
                  {language === 'ru' ? 'Ошибка загрузки скутеров' : 'Error loading scooters'}
                </div>
                <button 
                  onClick={fetchUniqueScooters}
                  className={styles.retryButton}
                >
                  {language === 'ru' ? 'Попробовать снова' : 'Try Again'}
                </button>
              </div>
            ) : (
              <div className={styles.scootersGrid}>
                {scooters.map((scooter) => (
                  <HomeScooterCard key={scooter.id} scooter={scooter} />
                ))}
              </div>
            )}
          </div>
          
          {!loading && !error && scooters.length === 0 && (
            <div className={styles.emptyContainer}>
              <div className={styles.emptyMessage}>
                {language === 'ru' ? 'Скутеры не найдены' : 'No scooters found'}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Advantages Section */}
      <section className={`${styles.section} ${styles.sectionGray}`}>
        <div className={styles.sectionContent}>
          <div className={styles.sectionHeader} style={{marginBottom:"0px"}}>
            <h2 className={styles.sectionTitle}>
              {language === 'ru' ? 'Наши преимущества' : 'Our Advantages'}
            </h2>
            <p className={styles.sectionSubtitle} style={{marginBottom:"0px"}}>
              {language === 'ru' 
                ? 'Почему клиенты выбирают именно нас' 
                : 'Why customers choose us'
              }
            </p>
          </div>

          {/* Ratings Section */}
          <div className={styles.ratingsSection} style={{marginBottom:"10px"}}>
            <div className={styles.ratingsGrid}>
              <a 
                href="https://yandex.com/maps/-/CLa25Fzz" 
                target="_blank" 
                rel="noopener noreferrer"
                className={styles.ratingCard}
              >
                <div className={styles.ratingLogo}>
                  <span className={styles.logoText}>Я</span>
                </div>
                <div className={styles.ratingInfo}>
                  <div className={styles.ratingStars}>
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={styles.star} />
                    ))}
                  </div>
                  <span className={styles.ratingValue}>5.0</span>
                </div>
                <span className={styles.ratingPlatform}>
                  {language === 'ru' ? 'Яндекс Карты' : 'Yandex Maps'}
                </span>
              </a>

              <a 
                href="https://maps.app.goo.gl/4NuJTrHYgnGgx7ET7" 
                target="_blank" 
                rel="noopener noreferrer"
                className={styles.ratingCard}
              >
                <div className={styles.ratingLogo}>
                  <span className={styles.logoText}>G</span>
                </div>
                <div className={styles.ratingInfo}>
                  <div className={styles.ratingStars}>
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={styles.star} />
                    ))}
                  </div>
                  <span className={styles.ratingValue}>4.98</span>
                </div>
                <span className={styles.ratingPlatform}>
                  {language === 'ru' ? 'Google Карты' : 'Google Maps'}
                </span>
              </a>
            </div>
          </div>
          
          <div className={styles.advantagesContainer}>
            {/* Animated Background Elements */}
            {/* <div className={styles.animatedBackground}>
              <div className={styles.floatingCircle}></div>
              <div className={styles.floatingCircle}></div>
              <div className={styles.floatingCircle}></div>
            </div> */}

            {/* Advantages Carousel */}
            <div className={styles.advantagesCarousel}>
              <div className={styles.carouselTrack}>
                {/* First set of slides */}
                <div className={styles.advantageSlide}>
                  <div className={styles.advantageNumber}>01</div>
                  <h3 className={styles.advantageTitle}>
                    {language === 'ru' ? 'Гибкая оплата' : 'Flexible Payment'}
                  </h3>
                  <p className={styles.advantageDescription}>
                    {language === 'ru' 
                      ? 'Принимаем оплату в том числе в рублях и криптовалюте' 
                      : 'We accept payment in rubles and cryptocurrency'
                    }
                  </p>
                </div>

                <div className={styles.advantageSlide}>
                  <div className={styles.advantageNumber}>02</div>
                  <h3 className={styles.advantageTitle}>
                    {language === 'ru' ? 'Помощь на дороге' : 'Roadside Assistance'}
                  </h3>
                  <p className={styles.advantageDescription}>
                    {language === 'ru' 
                      ? 'Помощь на дороге в случае аварии' 
                      : 'Roadside assistance in case of accident'
                    }
                  </p>
                </div>

                <div className={styles.advantageSlide}>
                  <div className={styles.advantageNumber}>03</div>
                  <h3 className={styles.advantageTitle}>
                    {language === 'ru' ? 'Страховка' : 'Insurance'}
                  </h3>
                  <p className={styles.advantageDescription}>
                    {language === 'ru' 
                      ? 'Возможность оформить страховку от ущерба третьим лицам' 
                      : 'Option to get third-party liability insurance'
                    }
                  </p>
                </div>

                <div className={styles.advantageSlide}>
                  <div className={styles.advantageNumber}>04</div>
                  <h3 className={styles.advantageTitle}>
                    {language === 'ru' ? 'Комплектация' : 'Equipment'}
                  </h3>
                  <p className={styles.advantageDescription}>
                    {language === 'ru' 
                      ? 'Шлемы, держатель для телефона в комплекте' 
                      : 'Helmets and phone holder included'
                    }
                  </p>
                </div>

                <div className={styles.advantageSlide}>
                  <div className={styles.advantageNumber}>05</div>
                  <h3 className={styles.advantageTitle}>
                    {language === 'ru' ? 'Без залога' : 'No Deposit'}
                  </h3>
                  <p className={styles.advantageDescription}>
                    {language === 'ru' 
                      ? 'Не нужен паспорт в залог' 
                      : 'No passport deposit required'
                    }
                  </p>
                </div>

                <div className={styles.advantageSlide}>
                  <div className={styles.advantageNumber}>06</div>
                  <h3 className={styles.advantageTitle}>
                    {language === 'ru' ? 'Кофр' : 'Top Case'}
                  </h3>
                  <p className={styles.advantageDescription}>
                    {language === 'ru' 
                      ? 'Кофр по запросу' 
                      : 'Top case available on request'
                    }
                  </p>
                </div>

                <div className={styles.advantageSlide}>
                  <div className={styles.advantageNumber}>07</div>
                  <h3 className={styles.advantageTitle}>
                    {language === 'ru' ? 'Доставка' : 'Delivery'}
                  </h3>
                  <p className={styles.advantageDescription}>
                    {language === 'ru' 
                      ? 'Доставка в любую точку острова в удобное для вас время' 
                      : 'Delivery anywhere on the island at your convenience'
                    }
                  </p>
                </div>

                {/* Duplicate set for infinite scroll */}
                <div className={styles.advantageSlide}>
                  <div className={styles.advantageNumber}>01</div>
                  <h3 className={styles.advantageTitle}>
                    {language === 'ru' ? 'Гибкая оплата' : 'Flexible Payment'}
                  </h3>
                  <p className={styles.advantageDescription}>
                    {language === 'ru' 
                      ? 'Принимаем оплату в том числе в рублях и криптовалюте' 
                      : 'We accept payment in rubles and cryptocurrency'
                    }
                  </p>
                </div>

                <div className={styles.advantageSlide}>
                  <div className={styles.advantageNumber}>02</div>
                  <h3 className={styles.advantageTitle}>
                    {language === 'ru' ? 'Помощь на дороге' : 'Roadside Assistance'}
                  </h3>
                  <p className={styles.advantageDescription}>
                    {language === 'ru' 
                      ? 'Помощь на дороге в случае аварии' 
                      : 'Roadside assistance in case of accident'
                    }
                  </p>
                </div>

                <div className={styles.advantageSlide}>
                  <div className={styles.advantageNumber}>03</div>
                  <h3 className={styles.advantageTitle}>
                    {language === 'ru' ? 'Страховка' : 'Insurance'}
                  </h3>
                  <p className={styles.advantageDescription}>
                    {language === 'ru' 
                      ? 'Возможность оформить страховку от ущерба третьим лицам' 
                      : 'Option to get third-party liability insurance'
                    }
                  </p>
                </div>

                <div className={styles.advantageSlide}>
                  <div className={styles.advantageNumber}>04</div>
                  <h3 className={styles.advantageTitle}>
                    {language === 'ru' ? 'Комплектация' : 'Equipment'}
                  </h3>
                  <p className={styles.advantageDescription}>
                    {language === 'ru' 
                      ? 'Шлемы, держатель для телефона в комплекте' 
                      : 'Helmets and phone holder included'
                    }
                  </p>
                </div>

                <div className={styles.advantageSlide}>
                  <div className={styles.advantageNumber}>05</div>
                  <h3 className={styles.advantageTitle}>
                    {language === 'ru' ? 'Без залога' : 'No Deposit'}
                  </h3>
                  <p className={styles.advantageDescription}>
                    {language === 'ru' 
                      ? 'Не нужен паспорт в залог' 
                      : 'No passport deposit required'
                    }
                  </p>
                </div>

                <div className={styles.advantageSlide}>
                  <div className={styles.advantageNumber}>06</div>
                  <h3 className={styles.advantageTitle}>
                    {language === 'ru' ? 'Кофр' : 'Top Case'}
                  </h3>
                  <p className={styles.advantageDescription}>
                    {language === 'ru' 
                      ? 'Кофр по запросу' 
                      : 'Top case available on request'
                    }
                  </p>
                </div>

                <div className={styles.advantageSlide}>
                  <div className={styles.advantageNumber}>07</div>
                  <h3 className={styles.advantageTitle}>
                    {language === 'ru' ? 'Доставка' : 'Delivery'}
                  </h3>
                  <p className={styles.advantageDescription}>
                    {language === 'ru' 
                      ? 'Доставка в любую точку острова в удобное для вас время' 
                      : 'Delivery anywhere on the island at your convenience'
                    }
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>
      </div>
    </>
  );
}
