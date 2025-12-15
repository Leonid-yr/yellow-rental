import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { 
  Scooter, 
  Bike,
  Car, 
  Gamepad2, 
  MapPin, 
  Clock, 
  Shield, 
  Truck, 
  CreditCard,
  ArrowRight,
  CheckCircle2,
  Gift,
  Zap,
  Star
} from 'lucide-react';
import styles from './HomePage.module.css';
import contactsStyles from '../styles/Contacts.module.css';
import indexStyles from './index.module.css';
import playstationStyles from '../styles/Playstation.module.css';

export default function HomePage() {
  const router = useRouter();
  const language = router.locale || router.defaultLocale || 'ru';
  const [isVisible, setIsVisible] = useState(false);
  const [visibleSections, setVisibleSections] = useState({});
  const heroRef = useRef(null);
  const servicesRef = useRef(null);
  const featuresRef = useRef(null);
  const locationRef = useRef(null);
  const carsRef = useRef(null);
  const playstationRef = useRef(null);

  useEffect(() => {
    setIsVisible(true);
    
    // Intersection Observer for scroll animations
    if (typeof window !== 'undefined' && 'IntersectionObserver' in window) {
      const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
      };

      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisibleSections(prev => ({
              ...prev,
              [entry.target.dataset.section]: true
            }));
          }
        });
      }, observerOptions);

      const refs = [
        { ref: servicesRef, section: 'services' },
        { ref: featuresRef, section: 'features' },
        { ref: locationRef, section: 'location' },
        { ref: carsRef, section: 'cars' },
        { ref: playstationRef, section: 'playstation' }
      ];

      // Use setTimeout to ensure refs are set
      setTimeout(() => {
        refs.forEach(({ ref, section }) => {
          if (ref.current) {
            ref.current.dataset.section = section;
            observer.observe(ref.current);
          }
        });
      }, 100);

      return () => {
        refs.forEach(({ ref }) => {
          if (ref.current) {
            observer.unobserve(ref.current);
          }
        });
      };
    }
  }, []);

  // SEO variables
  const siteUrl = 'https://yellow-rental.com';
  const currentPath = '/';
  const currentUrl = `${siteUrl}${currentPath}`;
  const locale = language === 'ru' ? 'ru_RU' : 'en_US';
  const pageTitle = language === 'ru' 
    ? 'Yellow Rental - Аренда скутеров, автомобилей и PlayStation 5 на Пхукете'
    : 'Yellow Rental - Scooter, Car and PlayStation 5 Rental in Phuket';
  const description = language === 'ru'
    ? 'Аренда скутеров, автомобилей и игровых консолей PlayStation 5 на Пхукете. Доставка по всему острову. Без залога. Лучшие цены.'
    : 'Rent scooters, cars and PlayStation 5 gaming consoles in Phuket. Island-wide delivery. No deposit. Best prices.';
  const ogImage = `${siteUrl}/og-image.jpg`;

  const defaultImageUrl = 'https://firebasestorage.googleapis.com/v0/b/crm-rent-6beb0.appspot.com/o/images%2FIMG_0046%202-min.JPG104764?alt=media&token=0bd1e097-b7db-49f5-ad43-42eff3981dc5';

  const scooters = [
    {
      name: language === 'ru' ? 'Honda Forza 350' : 'Honda Forza 350',
      imageUrl: 'https://firebasestorage.googleapis.com/v0/b/crm-rent-6beb0.appspot.com/o/images%2FИзображение%20JPEG-49EE-A588-57-1-min.jpeg301406?alt=media&token=cd75290d-1a81-4446-a893-6a4bd9637c7f'
    },
    {
      name: language === 'ru' ? 'Honda ADV 160' : 'Honda ADV 160',
      imageUrl: 'https://firebasestorage.googleapis.com/v0/b/crm-rent-6beb0.appspot.com/o/images%2FIMG_1937-min%20(1).JPG711660?alt=media&token=5b8e097d-5870-4029-9e7d-411c0eca0144'
    },
    {
      name: language === 'ru' ? 'Yamaha Aerox ABS' : 'Yamaha Aerox ABS',
      imageUrl: 'https://firebasestorage.googleapis.com/v0/b/crm-rent-6beb0.appspot.com/o/images%2FIMG_0998%202-min.jpg594955?alt=media&token=e4f07bcc-17a1-4f99-9a4a-0d1c6fef5240'
    },
    {
      name: language === 'ru' ? 'Honda Pcx 160 ABS' : 'Honda Pcx 160 ABS',
      imageUrl: 'https://firebasestorage.googleapis.com/v0/b/crm-rent-6beb0.appspot.com/o/images%2FIMG_5469%203-min.JPG072736?alt=media&token=6c9add47-6030-4047-948e-27667c4da65b'
    },
    {
      name: language === 'ru' ? 'Yamaha Nmax' : 'Yamaha Nmax',
      imageUrl: 'https://firebasestorage.googleapis.com/v0/b/crm-rent-6beb0.appspot.com/o/images%2FIMG_1434-min%20(1).JPG682012?alt=media&token=20b20f41-e75a-43ee-b38e-ed15b390d04f'
    },
    {
      name: language === 'ru' ? 'Yamaha Grand Filano ABS' : 'Yamaha Grand Filano ABS',
      imageUrl: 'https://firebasestorage.googleapis.com/v0/b/crm-rent-6beb0.appspot.com/o/images%2FIMG_2203-min.JPG452329?alt=media&token=75e12e86-02de-427e-9318-35f268ab5e2e'
    },
    {
      name: language === 'ru' ? 'Honda Click 160' : 'Honda Click 160',
      imageUrl: 'https://firebasestorage.googleapis.com/v0/b/crm-rent-6beb0.appspot.com/o/images%2FIMG_2295.jpeg229367?alt=media&token=c63d38ad-5ce1-405c-9b1b-beef02be19d0'
    },
    {
      name: language === 'ru' ? 'Honda Scoopy' : 'Honda Scoopy',
      imageUrl: 'https://firebasestorage.googleapis.com/v0/b/crm-rent-6beb0.appspot.com/o/images%2FIMG_5681%202-min.JPG672171?alt=media&token=857a674f-1ce0-4fe5-8c0e-26527829c02e'
    },
    {
      name: language === 'ru' ? 'Honda CBR 150R' : 'Honda CBR 150R',
      imageUrl: 'https://firebasestorage.googleapis.com/v0/b/crm-rent-6beb0.appspot.com/o/images%2FIMG_1634%202-min.JPG997189?alt=media&token=c6c45eac-8577-4716-8860-2cca19ecc70b'
    },
    {
      name: language === 'ru' ? 'Honda Click 125' : 'Honda Click 125',
      imageUrl: 'https://firebasestorage.googleapis.com/v0/b/crm-rent-6beb0.appspot.com/o/images%2FIMG_1005%202-min.jpg405910?alt=media&token=f1ff2348-603a-4e18-96e9-96ae24196fe3'
    }
  ];

  const cars = [
    {
      name: language === 'ru' ? 'Nissan Almera' : 'Nissan Almera',
      description: language === 'ru' ? 'Просторный' : 'Spacious',
      imageUrl: "https://firebasestorage.googleapis.com/v0/b/crm-rent-6beb0.appspot.com/o/images%2FIMG_9295%202-min.jpg503637?alt=media&token=b1aa5a24-09f5-4105-9d7f-e70ad8fa384c",
      rating: 5
    },
    {
      name: language === 'ru' ? 'Suzuki Celerio' : 'Suzuki Celerio',
      description: language === 'ru' ? 'Экономичный' : 'Economical',
      imageUrl: "https://firebasestorage.googleapis.com/v0/b/crm-rent-6beb0.appspot.com/o/images%2FIMG_5851%202-min.jpg206448?alt=media&token=c859a9ae-d26e-4b37-ae3a-16ae83fe12c7",
      rating: 4
    },
    {
      name: language === 'ru' ? 'Toyota Fortuner' : 'Toyota Fortuner',
      description: language === 'ru' ? 'Мощный' : 'Powerful',
      imageUrl: "https://firebasestorage.googleapis.com/v0/b/crm-rent-6beb0.appspot.com/o/images%2FIMG_8800%202-min.jpg000921?alt=media&token=0a5c0d02-6912-47bc-9d6f-c22ef62c15f3",
      rating: 5
    },
    {
      name: language === 'ru' ? 'Mitsubishi Mirage' : 'Mitsubishi Mirage',
      description: language === 'ru' ? 'Компактный' : 'Compact',
      imageUrl: "https://firebasestorage.googleapis.com/v0/b/crm-rent-6beb0.appspot.com/o/images%2FIMG_8971%202-min.jpg937525?alt=media&token=234310b7-d389-46e6-9706-af3210cdd519",
      rating: 4
    }
  ];

  const games = [
    {
      name: language === 'ru' ? 'The Last of Us Part II' : 'The Last of Us Part II',
      genre: language === 'ru' ? 'Экшен, Приключения' : 'Action, Adventure',
      imageUrl: 'https://firebasestorage.googleapis.com/v0/b/crm-rent-6beb0.appspot.com/o/allimages%2Fthe_lasr_of_us-two.jpeg?alt=media&token=e7de6eb7-46e4-4158-ab04-f976dff29416',
      comingSoon: false
    },
    {
      name: language === 'ru' ? 'FIFA 26' : 'FIFA 26',
      genre: language === 'ru' ? 'Спорт, Футбол' : 'Sports, Football',
      imageUrl: 'https://firebasestorage.googleapis.com/v0/b/crm-rent-6beb0.appspot.com/o/allimages%2Ffifa26.jpeg?alt=media&token=99253388-1dd1-4eea-a8e3-fc14da26ca94',
      comingSoon: false
    },
    {
      name: language === 'ru' ? 'God of War Ragnarök' : 'God of War Ragnarök',
      genre: language === 'ru' ? 'Экшен, RPG' : 'Action, RPG',
      imageUrl: 'https://firebasestorage.googleapis.com/v0/b/crm-rent-6beb0.appspot.com/o/allimages%2Fgod%20of%20war.webp?alt=media&token=a9d2be51-d200-470d-ba5b-bf5f4fbfcd63',
      comingSoon: false
    },
    {
      name: language === 'ru' ? 'GTA 6' : 'GTA 6',
      genre: language === 'ru' ? 'Экшен, Открытый мир' : 'Action, Open World',
      imageUrl: 'https://firebasestorage.googleapis.com/v0/b/crm-rent-6beb0.appspot.com/o/allimages%2Fgta6.jpeg?alt=media&token=f0b769fc-a6f0-4e44-a46f-c0292d226af4',
      comingSoon: true
    },
    {
      name: language === 'ru' ? 'It Takes Two' : 'It Takes Two',
      genre: language === 'ru' ? 'Кооператив, Платформер' : 'Co-op, Platformer',
      imageUrl: 'https://firebasestorage.googleapis.com/v0/b/crm-rent-6beb0.appspot.com/o/allimages%2Fit-takes-two.jpeg?alt=media&token=e8ef6777-a5bd-4aac-8f49-0320738bda34',
      comingSoon: false
    },
    {
      name: language === 'ru' ? 'Mortal Kombat 1' : 'Mortal Kombat 1',
      genre: language === 'ru' ? 'Файтинг' : 'Fighting',
      imageUrl: 'https://firebasestorage.googleapis.com/v0/b/crm-rent-6beb0.appspot.com/o/allimages%2Fmk1.jpeg?alt=media&token=0aa5bd98-1b07-4a8b-976a-60e66dff3bdb',
      comingSoon: false
    }
  ];

  const services = [
    {
      id: 'scooters',
      title: language === 'ru' ? 'Аренда скутеров' : 'Scooter Rental',
      description: language === 'ru' 
        ? 'Широкий выбор современных скутеров для комфортного передвижения по острову. Без залога, с доставкой.'
        : 'Wide selection of modern scooters for comfortable island travel. No deposit, with delivery.',
      iconComponent: Scooter,
      link: '/scooters',
      color: '#14b8a6',
      gradient: 'linear-gradient(135deg, #14b8a6 0%, #0d9488 100%)'
    },
    {
      id: 'scooters-fast',
      title: language === 'ru' ? 'Быстрая аренда скутеров' : 'Quick Scooter Rental',
      description: language === 'ru'
        ? 'Забронируйте скутер за 2 минуты. Мгновенное подтверждение. Доставка по всему Пхукету.'
        : 'Book a scooter in 2 minutes. Instant confirmation. Island-wide delivery.',
      iconComponent: Bike,
      link: '/scooters',
      color: '#0d9488',
      gradient: 'linear-gradient(135deg, #0d9488 0%, #0f766e 100%)'
    },
    {
      id: 'cars',
      title: language === 'ru' ? 'Автомобили' : 'Cars',
      description: language === 'ru'
        ? 'Надежные автомобили для комфортных поездок по Пхукету и за его пределами'
        : 'Reliable cars for comfortable trips around Phuket and beyond',
      iconComponent: Car,
      link: '/cars',
      color: '#16a34a',
      gradient: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)'
    },
    {
      id: 'playstation',
      title: 'PlayStation 5',
      description: language === 'ru'
        ? 'Аренда игровой консоли PlayStation 5 для незабываемого отдыха'
        : 'Rent PlayStation 5 gaming console for an unforgettable vacation',
      iconComponent: Gamepad2,
      link: '/playstation',
      color: '#8b5cf6',
      gradient: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)'
    }
  ];

  const features = [
    {
      iconComponent: Shield,
      title: language === 'ru' ? 'Страховка' : 'Insurance',
      description: language === 'ru'
        ? 'Возможность оформить страховку от ущерба третьим лицам'
        : 'Option to get third-party liability insurance'
    },
    {
      iconComponent: Truck,
      title: language === 'ru' ? 'Доставка' : 'Delivery',
      description: language === 'ru'
        ? 'Доставка в любую точку острова в удобное для вас время'
        : 'Delivery to any point on the island at your convenience'
    },
    {
      iconComponent: CreditCard,
      title: language === 'ru' ? 'Гибкая оплата' : 'Flexible Payment',
      description: language === 'ru'
        ? 'Оплата возможна в рублях, тайских батах и криптовалютах'
        : 'Payment in rubles, Thai baht and cryptocurrencies'
    },
    {
      iconComponent: CheckCircle2,
      title: language === 'ru' ? 'Без залога' : 'No Deposit',
      description: language === 'ru'
        ? 'Не нужен паспорт в залог при аренде скутера'
        : 'No passport deposit required for scooter rental'
    },
    {
      iconComponent: Clock,
      title: language === 'ru' ? 'Круглосуточно' : '24/7 Support',
      description: language === 'ru'
        ? 'Помощь на дороге в случае аварии или поломки'
        : 'Roadside assistance in case of accident or breakdown'
    },
    {
      iconComponent: Gift,
      title: language === 'ru' ? 'Комплектация' : 'Equipment',
      description: language === 'ru'
        ? 'Шлемы, держатель для телефона в комплекте, кофр по запросу'
        : 'Helmets, phone holder included, top case on request'
    }
  ];

  return (
    <>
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
        <meta property="og:image:alt" content={language === 'ru' ? 'Yellow Rental Главная' : 'Yellow Rental Home'} />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={ogImage} />

        <link rel="canonical" href={language === 'ru' ? `${siteUrl}${currentPath}` : `${siteUrl}/en${currentPath}`} />
        <link rel="alternate" hrefLang="ru" href={`${siteUrl}${currentPath}`} />
        <link rel="alternate" hrefLang="en" href={`${siteUrl}/en${currentPath}`} />
        <link rel="alternate" hrefLang="x-default" href={`${siteUrl}${currentPath}`} />

        <meta name="theme-color" content="#14b8a6" />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'LocalBusiness',
            name: 'Yellow Ride Rental co.,ltd',
            url: siteUrl,
            description,
            inLanguage: language === 'ru' ? 'ru' : 'en',
            address: {
              '@type': 'PostalAddress',
              streetAddress: 'No. 18/75, Village No.1 Kathu Sub-district',
              addressLocality: 'Kathu District',
              addressRegion: 'Phuket Province',
              addressCountry: 'TH'
            },
            telephone: '+66-91-795-7833',
            openingHours: 'Mo-Su 09:00-20:00',
            priceRange: '$$',
            servesCuisine: false,
            areaServed: {
              '@type': 'City',
              name: 'Phuket'
            }
          }) }}
        />
      </Head>

      <div className={styles.container}>
        {/* Hero Section */}
        <section 
          ref={heroRef}
          className={`${styles.heroSection} ${isVisible ? styles.visible : ''}`}
        >
          {/* <div className={styles.floatingElement1}>
            <div className={styles.floatingCircle1}></div>
          </div> */}
          {/* <div className={styles.floatingElement2}>
            <div className={styles.floatingCircle2}></div>
          </div> */}
          <div className={styles.heroContent}>
            <div className={styles.heroText}>
              <h1 className={styles.heroTitle}>
                {language === 'ru' ? (
                                    <>
                                    Аренда скутеров, автомобилей и игровых консолей на Пхукете
                                  </>
                  // <>
                  //   Аренда <span className={styles.textGradient}>скутеров</span>,{' '}
                  //   <span className={styles.textGradient}>автомобилей</span> и{' '}
                  //   <span className={styles.textGradient}>игровых консолей</span> на Пхукете
                  // </>
                ) : (
                  <>
                  Rent scooters, cars and PlayStation 5 in Phuket
                </>
                  // <>
                  //   Rent <span className={styles.textGradient}>Scooters</span>,{' '}
                  //   <span className={styles.textGradient}>Cars</span> and{' '}
                  //   <span className={styles.textGradient}>PlayStation 5</span> in Phuket
                  // </>
                )}
              </h1>
              <p className={styles.heroSubtitle}>
                {language === 'ru'
                  ? 'Лучший сервис аренды на острове. Доставка по всему Пхукету. Без залога паспорта. Гибкая оплата.'
                  : 'Best rental service on the island. Island-wide delivery. No passport deposit. Flexible payment.'}
              </p>
              <div className={styles.bookingSection}>
                <div className={styles.bookingButton}>
                  <span className={styles.bookingTitle}>
                    {language === 'ru' ? 'Забронировать' : 'Book Now'}
                  </span>
                  <div className={styles.bookingIcons}>
                    <Link href="/scooters" className={styles.bookingIconLink}>
                      <div className={styles.bookingIcon} style={{ background: 'linear-gradient(135deg, #14b8a6 0%, #0d9488 100%)' }}>
                        <Bike size={20} />
                      </div>
                    </Link>
                    <Link href="/cars" className={styles.bookingIconLink}>
                      <div className={styles.bookingIcon} style={{ background: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)' }}>
                        <Car size={20} />
                      </div>
                    </Link>
                    <Link href="/playstation" className={styles.bookingIconLink}>
                      <div className={styles.bookingIcon} style={{ background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)' }}>
                        <Gamepad2 size={20} />
                      </div>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Scooters Preview Section */}
        <section className={`${styles.section} ${styles.sectionWhite} ` } style={{paddingBottom: '1rem'}}>
          <div className={styles.sectionContent} style={{maxWidth: '1200px'}}>
            <div className={styles.sectionHeader} style={{marginBottom: '1rem'}}>
              <h2 className={styles.sectionTitle}>
                {language === 'ru' ? 'Новые и надежные скутеры для любых поездок' : 'New reliable scooters for any trips'}
              </h2>
              <p className={styles.sectionSubtitle}>
                {language === 'ru'
                  ? 'У нас доступны модели от 110cc до премиальных максискутеров'
                  : 'We have models from 110cc to premium maxi-scooters'}
              </p>
            </div>
            <div className={styles.scootersScrollContainer} >
              <div className={styles.scootersScroll} >
                {scooters.map((scooter, index) => (
                  <Link key={index} href="/scooters" className={styles.scooterPreviewCard} >
                    <div className={styles.scooterPreviewImage}>
                      <img 
                        src={scooter.imageUrl}
                        alt={scooter.name}
                        loading="lazy"
                      />
                    </div>
                    <h3  className={styles.scooterPreviewName}>{scooter.name}</h3>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Cars Preview Section */}
        <section 
          ref={carsRef}
          className={`${styles.section} ${styles.sectionGray} ${styles.sectionWithAnimation} ${visibleSections.cars ? styles.sectionVisible : ''}`}
        >
          <div className={styles.sectionContent} style={{maxWidth: '1200px'}}>
            <div className={styles.sectionHeader} style={{marginBottom: '1rem'}}>
              <h2 className={styles.sectionTitle} >
                {language === 'ru' ? 'Аренда автомобилей разных классов' : 'Rent cars of different classes'}
              </h2>
              <p className={styles.sectionSubtitle}>
                {language === 'ru'
                  ? 'От экономичных хэтчбеков до комфортных внедорожников для путешествий'
                  : 'From economical hatchbacks to comfortable SUVs for trips'}
              </p>
            </div>
            <div className={styles.carsScrollContainer}>
              <div className={styles.carsScroll}>
                {cars.map((car, index) => (
                  <Link key={index} href="/cars" className={styles.carPreviewCard}>
                    <div className={styles.carPreviewImage}>
                      <img 
                        src={car.imageUrl}
                        alt={car.name}
                        loading="lazy"
                      />
                    </div>
                    <div className={styles.carPreviewInfo}>
                      <h3 className={styles.carPreviewName}>{car.name}</h3>
                      <div className={styles.carPreviewBottom}>
                        <span className={styles.carPreviewDescription}>{car.description}</span>
                        <div className={styles.carPreviewRating}>
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              size={14}
                              className={`${styles.starIcon} ${i < car.rating ? styles.starFilled : styles.starEmpty}`}
                              fill={i < car.rating ? 'currentColor' : 'none'}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* PlayStation Games Section */}
        <section 
          ref={playstationRef}
          className={`${styles.section} ${styles.sectionWhite} ${styles.sectionWithAnimation} ${visibleSections.playstation ? styles.sectionVisible : ''}`}
        >
          <div className={styles.sectionContent} style={{maxWidth: '1200px'}}>
            <div className={styles.sectionHeader} style={{marginBottom: '1rem'}}>
              <h2 className={styles.sectionTitle}>
                {language === 'ru' ? 'Playstation 5 с самыми популярными играми' : 'PlayStation 5 with the most popular games '}
              </h2>
              <p className={styles.sectionSubtitle}>
                {language === 'ru'
                  ? 'Большая библиотека - более 2000 известных игр'
                  : 'Large library - over 2000 popular games'}
              </p>
            </div>
            <div className={styles.gamesScrollContainer}>
              <div className={styles.gamesScroll}>
                {games.map((game, index) => (
                  <Link key={index} href="/playstation" className={playstationStyles.gameSlide} style={{textDecoration: 'none', color: 'inherit', margin:"0px"}}>
                    <div className={playstationStyles.gameImageContainer}>
                      <img 
                        src={game.imageUrl}
                        alt={game.name}
                        className={playstationStyles.gameImage}
                        loading="lazy"
                      />
                      {game.comingSoon && (
                        <div className={playstationStyles.comingSoonBadge}>
                          {language === 'ru' ? 'Скоро' : 'Coming Soon'}
                        </div>
                      )}
                    </div>
                    <h3 className={playstationStyles.gameTitle}>{game.name}</h3>
                    <p className={playstationStyles.gameGenre}>{game.genre}</p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Services Section */}
        {/* <section 
          ref={servicesRef}
          className={`${styles.section} ${styles.sectionWhite} ${styles.sectionWithAnimation} ${visibleSections.services ? styles.sectionVisible : ''}`}
        >
          <div className={styles.sectionContent}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>
                {language === 'ru' ? 'Наши услуги' : 'Our Services'}
              </h2>
              <p className={styles.sectionSubtitle}>
                {language === 'ru'
                  ? 'Мы предоставляем в аренду скутеры, автомобили и игровые консоли PlayStation 5'
                  : 'We rent out scooters, cars and PlayStation 5 gaming consoles'}
              </p>
            </div>
            <div className={styles.servicesGrid}>
              {services.map((service, index) => {
                const IconComponent = service.iconComponent;
                if (!IconComponent) return null;
                return (
                  <Link
                    key={service.id}
                    href={service.link}
                    className={styles.serviceCard}
                    style={{ 
                      '--service-color': service.color,
                      '--service-gradient': service.gradient,
                      animationDelay: `${index * 0.1}s`
                    }}
                  >
                    <div className={styles.serviceIcon} style={{ background: service.gradient }}>
                      <IconComponent size={48} />
                    </div>
                    <h3 className={styles.serviceTitle}>{service.title}</h3>
                    <p className={styles.serviceDescription}>{service.description}</p>
                    <div className={styles.serviceLink}>
                      {language === 'ru' ? 'Подробнее' : 'Learn More'}
                      <ArrowRight size={16} />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section> */}

        {/* Features Section */}
        {/* <section 
          ref={featuresRef}
          className={`${styles.section} ${styles.sectionGray} ${styles.sectionWithAnimation} ${visibleSections.features ? styles.sectionVisible : ''}`}
        >
          <div className={styles.sectionContent}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>
                {language === 'ru' ? 'Почему выбирают нас' : 'Why Choose Us'}
              </h2>
              <p className={styles.sectionSubtitle}>
                {language === 'ru'
                  ? 'Уникальные условия аренды, которые делают нас лучшими'
                  : 'Unique rental conditions that make us the best'}
              </p>
            </div>
            <div className={styles.featuresGrid}>
              {features.map((feature, index) => {
                const IconComponent = feature.iconComponent;
                if (!IconComponent) return null;
                return (
                  <div
                    key={index}
                    className={styles.featureCard}
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <div className={styles.featureIcon}>
                      <IconComponent size={32} />
                    </div>
                    <h3 className={styles.featureTitle}>{feature.title}</h3>
                    <p className={styles.featureDescription}>{feature.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section> */}

        {/* Location Section */}
        <section 
          ref={locationRef}
          className={`${styles.section} ${styles.sectionGray} ${styles.sectionWithAnimation} ${visibleSections.location ? styles.sectionVisible : ''}`} style={{paddingBottom: '2.5rem'}}
        >
          <div className={styles.sectionContent} style={{maxWidth: '1200px'}}>
            <div className={styles.sectionHeader} style={{marginBottom: '1rem'}}>
              <h2 className={styles.sectionTitle}>
                {language === 'ru' ? 'Наше местоположение' : 'Our Location'}
              </h2>
              <p className={styles.sectionSubtitle}>
                {language === 'ru'
                  ? 'Мы находимся на Пхукете и обслуживаем весь остров'
                  : 'We are located in Phuket and serve the entire island'}
              </p>
            </div>
            
            <div className={contactsStyles.mapContainer}>
              <div className={contactsStyles.mapWrapper}>
                <iframe 
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d126461.54046919322!2d98.34538310070953!3d7.903098674442691!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x305031b24d503ac7%3A0x9ca5372d46cf8f8d!2zWUVMTE9XIFJFTlRBTCAvINCf0YDQvtC60LDRgiDRgdC60YPRgtC10YDQvtCy!5e0!3m2!1sru!2sth!4v1758540999582!5m2!1sru!2sth" 
                  width="100%" 
                  height="450" 
                  style={{ border: 0 }} 
                  allowFullScreen="" 
                  loading="lazy" 
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Yellow Rental Location"
                />
              </div>
              
              <div className={contactsStyles.locationInfo}>
                <div className={contactsStyles.companyInfo}>
                  <h4 className={contactsStyles.companyTitle}>
                    <MapPin size={20} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                    {language === 'ru' ? 'Компания:' : 'Company:'}
                  </h4>
                  <div className={contactsStyles.companyDetails}>
                    <h3 className={contactsStyles.companyName}>
                      Yellow Ride Rental co.,ltd
                    </h3>
                    <p className={contactsStyles.companyAddress}>
                      No. 18/75, Village No.1 Kathu Sub-district, Kathu District, Phuket Province.
                    </p>
                  </div>
                </div>
                
                <div className={contactsStyles.workingHours}>
                  <h4 className={contactsStyles.hoursTitle}>
                    <Clock size={20} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                    {language === 'ru' ? 'Время работы:' : 'Working Hours:'}
                  </h4>
                  <div className={contactsStyles.hoursList}>
                    <div className={contactsStyles.hoursItem}>
                      <span className={contactsStyles.hoursDay}>
                        {language === 'ru' ? 'Понедельник - Воскресенье' : 'Monday - Sunday'}
                      </span>
                      <span className={contactsStyles.hoursTime}>
                        09:00 - 20:00
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        {/* <section className={`${styles.section} ${styles.ctaSection}`}>
          <div className={styles.ctaContent}>
            <h2 className={styles.ctaTitle}>
              {language === 'ru' 
                ? 'Готовы начать ваше приключение?' 
                : 'Ready to Start Your Adventure?'}
            </h2>
            <p className={styles.ctaSubtitle}>
              {language === 'ru'
                ? 'Забронируйте транспорт прямо сейчас и получите лучшие условия'
                : 'Book your vehicle now and get the best conditions'}
            </p>
            <div className={styles.ctaButtons}>
              <Link href="/scooters" className={styles.btnPrimary}>
                {language === 'ru' ? 'Забронировать сейчас' : 'Book Now'}
                <ArrowRight size={20} />
              </Link>
              <Link href="/contacts" className={styles.btnSecondary}>
                {language === 'ru' ? 'Связаться с нами' : 'Contact Us'}
              </Link>
            </div>
          </div>
        </section> */}

        {/* Reviews Section */}
        <section className={`${styles.section} ${styles.sectionWhite}`}>
          <div className={styles.sectionContent} style={{maxWidth: '1200px'}}>
            <div className={styles.sectionHeader} style={{marginBottom: '1rem'}}>
              <h2 className={styles.sectionTitle}>
                {language === 'ru' ? 'Отзывы наших клиентов' : 'Customer Reviews'}
              </h2>
              <p className={styles.sectionSubtitle}>
                {language === 'ru'
                  ? 'Мы ценим мнение каждого клиента'
                  : 'We value every customer\'s opinion.'}
              </p>
            </div>
            <div className={indexStyles.ratingsSection}>
              <div className={indexStyles.ratingsGrid}>
                <a 
                  href="https://yandex.com/maps/-/CLa25Fzz" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className={indexStyles.ratingCard}
                >
                  <div className={indexStyles.ratingLogo}>
                    <span className={indexStyles.logoText}>Я</span>
                  </div>
                  <div className={indexStyles.ratingInfo}>
                    <div className={indexStyles.ratingStars}>
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={indexStyles.star} size={14} />
                      ))}
                    </div>
                    <span className={indexStyles.ratingValue}>5.0</span>
                  </div>
                  <span className={indexStyles.ratingPlatform}>
                    {language === 'ru' ? 'Яндекс Карты' : 'Yandex Maps'}
                  </span>
                </a>

                <a 
                  href="https://maps.app.goo.gl/4NuJTrHYgnGgx7ET7" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className={indexStyles.ratingCard}
                >
                  <div className={indexStyles.ratingLogo}>
                    <span className={indexStyles.logoText}>G</span>
                  </div>
                  <div className={indexStyles.ratingInfo}>
                    <div className={indexStyles.ratingStars}>
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={indexStyles.star} size={14} />
                      ))}
                    </div>
                    <span className={indexStyles.ratingValue}>4.98</span>
                  </div>
                  <span className={indexStyles.ratingPlatform}>
                    {language === 'ru' ? 'Google Карты' : 'Google Maps'}
                  </span>
                </a>
              </div>
            </div>
          </div>
        </section>
    </div>
    </>
  );
}
