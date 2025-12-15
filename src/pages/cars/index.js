import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useLanguage } from '../../contexts/LanguageContext';
import { getTranslation } from '../../locales/translations';
import { api } from '../../utils/api';
import {Star, ArrowLeft, MapPin, Calendar, Clock, Truck } from 'lucide-react';
import CarCard from '../../components/CarCard';
import PageLoader from '../../components/PageLoader';
import styles from '../index.module.css';


export default function CarsPage() {
  const { language } = useLanguage();
  const router = useRouter();
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const siteUrl = 'https://yellow-rental.com';
  const currentPath = '/cars';
  const currentUrl = `${siteUrl}${currentPath}`;
  const locale = language === 'ru' ? 'ru_RU' : 'en_US';
  const pageTitle = language === 'ru'
    ? 'Аренда автомобилей на Пхукете | Yellow Rental '
    : 'Car Rental in Phuket | Yellow Rental ';
  const description = language === 'ru'
    ? 'Выберите и арендуйте автомобиль на Пхукете: новые, надежные авто с доставкой по всему острову. Гибкая оплата, страховка, помощь на дороге.'
    : 'Choose and rent a car in Phuket: new, reliable cars with island-wide delivery. Flexible payment, insurance, roadside assistance.';
  const ogImage = `${siteUrl}/og-image.jpg`;

  useEffect(() => {
    fetchCars();
  }, []);

  const fetchCars = async () => {
    try {
      setLoading(true);
      
      const data = await api.getCars();
      
      if (data.success) {
        setCars(data.data);
        console.log("Полученные автомобили:", data.data);
      } else {
        setError('Failed to fetch cars');
      }
    } catch (err) {
      setError('Network error');
      console.error('Error fetching cars:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleBackToSearch = () => {
    router.push('/');
  };

  // if (loading) {
  //   return (
  //     <PageLoader 
  //       message={language === 'ru' ? 'Загрузка автомобилей...' : 'Loading cars...'} 
  //       size="large"
  //     />
  //   );
  // }

  if (error) {
    return (
      <div className={styles.errorContainer}>
        <div className={styles.errorContent}>
          <div className={styles.errorIcon}>⚠️</div>
          <h2 className={styles.errorTitle}>{getTranslation(language, 'error')}</h2>
          <p className={styles.errorMessage}>{error}</p>
          <button
            onClick={fetchCars}
            className={styles.retryButton}
          >
            {getTranslation(language, 'tryAgain')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Head>
        <title>{pageTitle}</title>
        <meta name="description" content={description} />
        <meta name="robots" content="index, follow" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta httpEquiv="Content-Language" content={language === 'ru' ? 'ru' : 'en'} />

        <meta property="og:type" content="website" />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={currentUrl} />
        <meta property="og:site_name" content="Yellow Ride Rental co.,ltd" />
        <meta property="og:locale" content={locale} />
        <meta property="og:image" content={ogImage} />
        <meta property="og:image:alt" content={language === 'ru' ? 'Аренда автомобилей на Пхукете' : 'Car rental in Phuket'} />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={ogImage} />

        <link rel="canonical" href={currentUrl} />
        <link rel="alternate" hrefLang="en" href={`${siteUrl}${currentPath}`} />
        <link rel="alternate" hrefLang="ru" href={`${siteUrl}${currentPath}?lang=ru`} />
        <link rel="alternate" hrefLang="x-default" href={`${siteUrl}${currentPath}`} />

        <meta name="theme-color" content="#14b8a6" />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            name: pageTitle,
            url: currentUrl,
            inLanguage: language === 'ru' ? 'ru' : 'en',
            description,
            publisher: {
              '@type': 'Organization',
              name: 'Yellow Ride Rental co.,ltd',
              url: siteUrl,
              logo: {
                '@type': 'ImageObject',
                url: `${siteUrl}/logo.png`
              }
            },
            mainEntity: {
              '@type': 'CollectionPage',
              name: language === 'ru' ? 'Каталог автомобилей' : 'Cars catalog'
            }
          }) }}
        />
      </Head>

      <div className={styles.container}>
    <section id="scooters-section" className={`${styles.section} ${styles.sectionGray}`}>
        <div className={styles.sectionContent}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>
            {language === 'ru' ? 'Популярные модели автомобилей' : 'Popular Car Models'}
            </h2>
            <p className={styles.sectionSubtitle}>
            {language === 'ru' 
            ? 'Комфортные и надежные автомобили для вашего путешествия по Пхукету' 
            : 'Comfortable and reliable cars for your Phuket adventure'
          }
            </p>
          </div>
          
          {/* Scooters Container */}
          <div className={styles.scootersContainer}>
          {loading ? (
            <PageLoader 
              message={language === 'ru' ? 'Загрузка автомобилей...' : 'Loading cars...'} 
                size="medium"
            />
          ) : (
              <div className={styles.scootersGrid}>
              {cars.map((car) => (
              <div key={car.id} id={`car-${car.id}`}>
                <CarCard 
                  car={car} 
                  rentalDays={1}
                  startDate={null}
                  endDate={null}
                  startTime={null}
                  endTime={null}
                  deliveryLocation={null}
                  deliveryPrice={null}
                />
              </div>
            ))}
              </div>
                        )}
          </div>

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
                      ? 'Страховка первого класса с полным покрытием' 
                      : 'First class insurance with full coverage'
                    }
                  </p>
                </div>

                <div className={styles.advantageSlide}>
                  <div className={styles.advantageNumber}>04</div>
                  <h3 className={styles.advantageTitle}>
                    {language === 'ru' ? 'Без залога паспорт' : 'No Deposit Passport'}
                  </h3>
                  <p className={styles.advantageDescription}>
                    {language === 'ru' 
                      ? 'Паспорт в залог оставлять не нужно' 
                      : 'Passport deposit not required'
                    }
                  </p>
                </div>

                <div className={styles.advantageSlide}>
                  <div className={styles.advantageNumber}>05</div>
                  <h3 className={styles.advantageTitle}>
                    {language === 'ru' ? 'Детское кресло' : 'Child Seat'}
                  </h3>
                  <p className={styles.advantageDescription}>
                    {language === 'ru' 
                      ? 'Детское кресло по запросу' 
                      : 'Child seat available on request'
                    }
                  </p>
                </div>

                <div className={styles.advantageSlide}>
                  <div className={styles.advantageNumber}>06</div>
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
                      ? 'Страховка первого класса с полным покрытием' 
                      : 'First class insurance with full coverage'
                    }
                  </p>
                </div>

                <div className={styles.advantageSlide}>
                  <div className={styles.advantageNumber}>04</div>
                  <h3 className={styles.advantageTitle}>
                    {language === 'ru' ? 'Без залога паспорт' : 'No Deposit Passport'}
                  </h3>
                  <p className={styles.advantageDescription}>
                    {language === 'ru' 
                      ? 'Паспорт в залог оставлять не нужно' 
                      : 'Passport deposit not required'
                    }
                  </p>
                </div>

                <div className={styles.advantageSlide}>
                  <div className={styles.advantageNumber}>05</div>
                  <h3 className={styles.advantageTitle}>
                    {language === 'ru' ? 'Детское кресло' : 'Child Seat'}
                  </h3>
                  <p className={styles.advantageDescription}>
                    {language === 'ru' 
                      ? 'Детское кресло по запросу' 
                      : 'Child seat available on request'
                    }
                  </p>
                </div>

                <div className={styles.advantageSlide}>
                  <div className={styles.advantageNumber}>06</div>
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
    </div>
  );
}
