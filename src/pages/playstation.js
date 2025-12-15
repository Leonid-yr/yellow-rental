import { useLanguage } from '../contexts/LanguageContext';
import { Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import Head from 'next/head';
import { utmStorage } from '../utils/utmStorage';
import styles from '../pages/index.module.css';
import playstationStyles from '../styles/Playstation.module.css';
import PlaystationBookingModal from '../components/PlaystationBookingModal';
import Image from 'next/image';

// Серверная генерация мета-данных
export async function getStaticProps({ locale }) {
  // Формируем SEO мета-данные на сервере с учетом локали
  const pageTitle = locale === 'ru' 
    ? 'Аренда PlayStation 5 на Пхукете | Yellow Rental'
    : 'PlayStation 5 Rental in Phuket | Yellow Rental';
  
  const description = locale === 'ru' 
    ? 'Аренда PlayStation 5 на Пхукете. Играйте в новейшие игры на PS5. Доставка по всему острову. Лучшие цены!'
    : 'Rent PlayStation 5 in Phuket. Play the latest PS5 games. Island-wide delivery. Best prices!';

  const keywords = locale === 'ru'
    ? 'аренда плейстейшн 5 пхукет, аренда ps5 пхукет, аренда консоли пхукет, playstation rental phuket'
    : 'playstation 5 rental phuket, ps5 rental phuket, console rental phuket, gaming rental phuket';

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

export default function PlaystationPage({ seoTitle, seoDescription, seoKeywords, locale: pageLocale }) {
  const { language } = useLanguage();
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [allPeriods, setAllPeriods] = useState([]);

  // Вызываем API для получения данных PlayStation 5
  useEffect(() => {
    const fetchPlaystationData = async () => {
      try {        
        const response = await fetch('/api/playstation');
        const result = await response.json();
        // console.log('🎮 Данные PlayStation 5 получены успешно:', result.data[0].pricePeriods);
        setAllPeriods(result.data[0].pricePeriods);
        if (result.success) {
        } else {
        }
      } catch (error) {
        console.error('❌ Ошибка при вызове API PlayStation 5:', error);
      }
    };

    fetchPlaystationData();
    // Check and save utm_agent from URL
    utmStorage.checkAndSaveFromUrl();
  }, []);

  const handleBookingClick = () => {
    setIsBookingModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsBookingModalOpen(false);
  };

  // SEO данные из props (серверные)
  const siteUrl = 'https://yellow-rental.com';
  const currentPath = '/playstation';
  const locale = pageLocale === 'ru' ? 'ru_RU' : 'en_US';
  const ogImage = `${siteUrl}/og-image.jpg`;

  return (
    <div>
      <Head>
        <title>{seoTitle}</title>
        <meta name="description" content={seoDescription} />
        <meta name="keywords" content={seoKeywords} />
        <meta name="robots" content="index, follow" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta httpEquiv="Content-Language" content={pageLocale} />

        {/* hreflang теги для альтернативных языков */}
        <link rel="alternate" hrefLang="ru" href={`${siteUrl}${currentPath}`} />
        <link rel="alternate" hrefLang="en" href={`${siteUrl}/en${currentPath}`} />
        <link rel="alternate" hrefLang="x-default" href={`${siteUrl}${currentPath}`} />

        {/* Canonical URL */}
        <link rel="canonical" href={pageLocale === 'ru' ? `${siteUrl}${currentPath}` : `${siteUrl}/en${currentPath}`} />

        <meta property="og:type" content="website" />
        <meta property="og:title" content={seoTitle} />
        <meta property="og:description" content={seoDescription} />
        <meta property="og:url" content={pageLocale === 'ru' ? `${siteUrl}${currentPath}` : `${siteUrl}/en${currentPath}`} />
        <meta property="og:site_name" content="Yellow Ride Rental co.,ltd" />
        <meta property="og:locale" content={locale} />
        <meta property="og:locale:alternate" content={pageLocale === 'ru' ? 'en_US' : 'ru_RU'} />
        <meta property="og:image" content={ogImage} />
        <meta property="og:image:alt" content={language === 'ru' ? 'Аренда PlayStation 5 на Пхукете' : 'PlayStation 5 rental in Phuket'} />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={seoTitle} />
        <meta name="twitter:description" content={seoDescription} />
        <meta name="twitter:image" content={ogImage} />

        <meta name="theme-color" content="#14b8a6" />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            name: seoTitle,
            url: pageLocale === 'ru' ? `${siteUrl}${currentPath}` : `${siteUrl}/en${currentPath}`,
            inLanguage: language === 'ru' ? 'ru' : 'en',
            description: seoDescription,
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
              '@type': 'Service',
              name: language === 'ru' ? 'Аренда PlayStation 5' : 'PlayStation 5 Rental',
              description: language === 'ru' 
                ? 'Аренда PlayStation 5 с играми и геймпадами на Пхукете'
                : 'PlayStation 5 rental with games and controllers in Phuket',
              provider: {
                '@type': 'Organization',
                name: 'Yellow Ride Rental co.,ltd'
              },
              areaServed: {
                '@type': 'Place',
                name: 'Phuket, Thailand'
              },
              offers: {
                '@type': 'Offer',
                description: language === 'ru' 
                  ? 'Аренда PlayStation 5 с доставкой по всему Пхукету'
                  : 'PlayStation 5 rental with delivery across Phuket'
              }
            }
          }) }}
        />
      </Head>

      <div className={styles.container}>
      {/* Hero Section */}
      <section className={`${styles.section} ${styles.sectionWhite}`}>
        <div className={styles.sectionContent}>
          <div className={styles.sectionHeader}>
            <h1 className={styles.sectionTitle}>
              {language === 'ru' ? 'PlayStation 5 в аренду на Пхукете' : 'PlayStation 5 for rent in Phuket'}
            </h1>
            {/* <p className={styles.sectionSubtitle}>
              {language === 'ru' 
                ? 'Аренда PlayStation 5 для незабываемого игрового опыта на Пхукете' 
                : 'Rent PlayStation 5 for an unforgettable gaming experience in Phuket'
              }
            </p> */}
          </div>

          {/* PlayStation Image and Info */}
          <div className={playstationStyles.playstationContainer}>
            <div className={playstationStyles.playstationContent}>
              <div className={playstationStyles.playstationImage}>
                <Image 
                  src="https://firebasestorage.googleapis.com/v0/b/crm-rent-6beb0.appspot.com/o/allimages%2Fps5.jpeg?alt=media&token=a058db98-a40c-411b-b1c6-94968e7a1618"
                  alt="PlayStation 5"
                  className={playstationStyles.consoleImage}
                  width={500}
                  height={250}
                  quality={50}
                  loading="lazy"
                />
              </div>
              <div className={playstationStyles.playstationInfo}>
                {/* <h2 className={playstationStyles.consoleTitle}>
                  {language === 'ru' ? 'PlayStation 5' : 'PlayStation 5'}
                </h2> */}
                <p className={playstationStyles.consoleDescription}>
                  {language === 'ru' 
                    ? 'Сдаём в аренду Sony PlayStation 5 на Пхукете. Консоль, игры и геймпады включены. Быстрая доставка в отель, виллу или домой. Отличный вариант для отдыха с друзьями и семьёй!' 
                    : 'We rent out Sony PlayStation 5 in Phuket. The console, games, and controllers are included. Fast delivery to your hotel, villa, or home. A perfect option for enjoying time with friends and family!'
                  }
                </p>
                <button 
                  className={playstationStyles.bookingButton}
                  onClick={handleBookingClick}
                >
                  {language === 'ru' ? 'Забронировать' : 'Book Now'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Advantages Section */}
      <section className={`${styles.section} ${styles.sectionGray}`}>
        <div className={styles.sectionContent}>
          <div className={styles.sectionHeader} style={{marginBottom:"0px"}}>
            <h2 className={styles.sectionTitle}>
              {language === 'ru' ? 'Преимущества аренды PlayStation 5' : 'PlayStation 5 Rental Benefits'}
            </h2>
            {/* <p className={styles.sectionSubtitle} style={{marginBottom:"0px"}}>
              {language === 'ru' 
                ? 'Зачем арендовать PlayStation 5 у нас?' 
                : 'Why choose our PlayStation 5 rental service'
              }
            </p> */}
          </div>

          <div className={playstationStyles.advantagesGrid}>
            <div className={playstationStyles.advantageSlide}>
              <div className={playstationStyles.advantageNumber}>
                <Image 
                  src="https://firebasestorage.googleapis.com/v0/b/crm-rent-6beb0.appspot.com/o/allimages%2Fps%20store.png?alt=media&token=5293858f-ec9a-437d-b1f0-3344cf2c525d"
                  alt="PS Store Icon"
                  className={playstationStyles.advantageIcon}
                  style={{width:"25px"}}
                  quality={25}
                  loading="lazy"
                  width={30}
                  height={30}
                />
              </div>
              <h3 className={playstationStyles.advantageTitle}>
                {language === 'ru' ? 'Библиотека игр' : 'Game Library'}
              </h3>
              <p className={playstationStyles.advantageDescription}>
                {language === 'ru' ? 'Более 1000 игр в подписках Deluxe и EA Sports' : 'Over 1000 games in Deluxe and EA Sports subscriptions'}
              </p>
            </div>

            <div className={playstationStyles.advantageSlide}>
              <div className={playstationStyles.advantageNumber}>
                <img 
                  src="https://firebasestorage.googleapis.com/v0/b/crm-rent-6beb0.appspot.com/o/allimages%2Fps5%20complect.png?alt=media&token=eb08f6a2-8f4a-4e45-b278-0636d54d6a5b"
                  alt="PS Store Icon"
                  className={playstationStyles.advantageIcon}
                />
              </div>
              <h3 className={playstationStyles.advantageTitle}>
                {language === 'ru' ? 'Полный комплект' : 'Complete Set'}
              </h3>
              <p className={playstationStyles.advantageDescription}>
                {language === 'ru' ? 'Два геймпада с беспроводной зарядкой в комплекте' : 'Two controllers with wireless charging included'}
              </p>
            </div>

            <div className={playstationStyles.advantageSlide}>
              <div className={playstationStyles.advantageNumber}>
                <Image 
                  src="https://firebasestorage.googleapis.com/v0/b/crm-rent-6beb0.appspot.com/o/allimages%2Fgamepads.png?alt=media&token=62eb2d2d-ba3f-467e-8124-cf4c5a8d2e56"
                  alt="PS Store Icon"
                  className={playstationStyles.advantageIcon}
                  width={30}
                  height={30}
                  quality={25}
                  loading="lazy"
                />
              </div>
              <h3 className={playstationStyles.advantageTitle}>
                {language === 'ru' ? 'Дополнительные геймпады' : 'Extra Controllers'}
              </h3>
              <p className={playstationStyles.advantageDescription}>
                {language === 'ru' ? 'Дополнительные геймпады по запросу' : 'Additional controllers on request'}
              </p>
            </div>

            <div className={playstationStyles.advantageSlide}>
              <div className={playstationStyles.advantageNumber}>
                <Image 
                  src="https://firebasestorage.googleapis.com/v0/b/crm-rent-6beb0.appspot.com/o/allimages%2Fdelivert.png?alt=media&token=0ce6ea6a-e6c0-424c-9f57-8605b099053c"
                  alt="PS Store Icon"
                  className={playstationStyles.advantageIcon}
                  style={{height:"35px"}}
                  width={30}
                  height={30}
                  quality={85}
                  loading="lazy"
                />
              </div>
              <h3 className={playstationStyles.advantageTitle}>
                {language === 'ru' ? 'Доставка' : 'Delivery'}
              </h3>
              <p className={playstationStyles.advantageDescription}>
                {language === 'ru' ? 'Доставка в любую точку острова' : 'Delivery anywhere on the island'}
              </p>
            </div>

            <div className={playstationStyles.advantageSlide}>
              <div className={playstationStyles.advantageNumber}>
                <Image 
                  src="https://firebasestorage.googleapis.com/v0/b/crm-rent-6beb0.appspot.com/o/allimages%2Fmetods.png?alt=media&token=4e7918ee-bb09-4578-868a-54e3c63bb33f"
                  alt="PS Store Icon"
                  className={playstationStyles.advantageIcon}
                  style={{width:"35px"}}
                  width={30}
                  height={30}
                  quality={85}
                  loading="lazy"
                />
              </div>
              <h3 className={playstationStyles.advantageTitle}>
                {language === 'ru' ? 'Гибкая оплата' : 'Flexible Payment'}
              </h3>
              <p className={playstationStyles.advantageDescription}>
                {language === 'ru' ? 'Оплата в любой валюте' : 'Payment in any currency'}
              </p>
            </div>

            <div className={playstationStyles.advantageSlide}>
              <div className={playstationStyles.advantageNumber}>
                <Image 
                  src="https://firebasestorage.googleapis.com/v0/b/crm-rent-6beb0.appspot.com/o/allimages%2Fcalendar.png?alt=media&token=ee37016e-af8b-4930-8d48-9a1173cacc45"
                  alt="PS Store Icon"
                  className={playstationStyles.advantageIcon}
                  style={{width:"30px"}}
                  width={30}
                  height={30}
                  quality={85}
                  loading="lazy"
                />
              </div>
              <h3 className={playstationStyles.advantageTitle}>
                {language === 'ru' ? 'Срок аренды' : 'Rental period'}
              </h3>
              <p className={playstationStyles.advantageDescription}>
                {language === 'ru' ? 'Любой срок аренды' : 'Any rental period'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Games Section */}
      <section className={`${styles.section} ${styles.sectionGray}`} style={{paddingBottom:"1rem"}}>
        <div className={styles.sectionContent}>
          <div className={styles.sectionHeader} style={{marginBottom:"0px"}}>
            <h2 className={styles.sectionTitle}>
              {language === 'ru' ? 'Популярные игры' : 'Popular Games'}
            </h2>
            <p className={styles.sectionSubtitle} style={{marginBottom:"0px"}}>
              {language === 'ru' 
                ? 'Мы предлагаем вам самые популярные игры для PlayStation 5' 
                : 'We offer you the most popular games for PlayStation 5'
              }
            </p>
          </div>

          {/* Games Carousel */}
          <div className={styles.advantagesContainer}>
            <div className={styles.advantagesCarousel}>
              <div className={styles.carouselTrack}>
                {/* First set of games */}
                <div className={playstationStyles.gameSlide}>
                  <div className={playstationStyles.gameImageContainer}>
                    <Image 
                      src="https://firebasestorage.googleapis.com/v0/b/crm-rent-6beb0.appspot.com/o/allimages%2Fthe_lasr_of_us-two.jpeg?alt=media&token=e7de6eb7-46e4-4158-ab04-f976dff29416"
                      alt="The Last of Us Part II"
                      className={playstationStyles.gameImage}
                      width={300}
                      height={250}
                      quality={85}
                      loading="lazy"
                    />
                  </div>
                  <h3 className={playstationStyles.gameTitle}>
                    {language === 'ru' ? 'The Last of Us Part II' : 'The Last of Us Part II'}
                  </h3>
                  <p className={playstationStyles.gameGenre}>
                    {language === 'ru' ? 'Экшен, Приключения' : 'Action, Adventure'}
                  </p>
                </div>

                <div className={playstationStyles.gameSlide}>
                  <div className={playstationStyles.gameImageContainer}>
                    <Image 
                      src="https://firebasestorage.googleapis.com/v0/b/crm-rent-6beb0.appspot.com/o/allimages%2Ffifa26.jpeg?alt=media&token=99253388-1dd1-4eea-a8e3-fc14da26ca94"
                      alt="FIFA 26"
                      className={playstationStyles.gameImage}
                      width={300}
                      height={250}
                      quality={85}
                      loading="lazy"
                    />
                  </div>
                  <h3 className={playstationStyles.gameTitle}>
                    {language === 'ru' ? 'FIFA 26' : 'FIFA 26'}
                  </h3>
                  <p className={playstationStyles.gameGenre}>
                    {language === 'ru' ? 'Спорт, Футбол' : 'Sports, Football'}
                  </p>
                </div>

                <div className={playstationStyles.gameSlide}>
                  <div className={playstationStyles.gameImageContainer}>
                    <Image 
                      src="https://firebasestorage.googleapis.com/v0/b/crm-rent-6beb0.appspot.com/o/allimages%2Fgod%20of%20war.webp?alt=media&token=a9d2be51-d200-470d-ba5b-bf5f4fbfcd63"
                      alt="God of War Ragnarök"
                      className={playstationStyles.gameImage}
                      width={300}
                      height={250}
                      quality={85}
                      loading="lazy"
                    />
                  </div>
                  <h3 className={playstationStyles.gameTitle}>
                    {language === 'ru' ? 'God of War Ragnarök' : 'God of War Ragnarök'}
                  </h3>
                  <p className={playstationStyles.gameGenre}>
                    {language === 'ru' ? 'Экшен, RPG' : 'Action, RPG'}
                  </p>
                </div>

                <div className={playstationStyles.gameSlide}>
                  <div className={playstationStyles.gameImageContainer}>
                    <Image 
                      src="https://firebasestorage.googleapis.com/v0/b/crm-rent-6beb0.appspot.com/o/allimages%2Fgta6.jpeg?alt=media&token=f0b769fc-a6f0-4e44-a46f-c0292d226af4"
                      alt="GTA 6"
                      className={playstationStyles.gameImage}
                      width={300}
                      height={250}
                      quality={85}
                      loading="lazy"
                    />
                    <div className={playstationStyles.comingSoonBadge}>
                        {language === 'ru' ? 'Скоро' : 'Coming Soon'}
                    </div>
                  </div>
                  <h3 className={playstationStyles.gameTitle}>
                    {language === 'ru' ? 'GTA 6' : 'GTA 6'}
                  </h3>
                  <p className={playstationStyles.gameGenre}>
                    {language === 'ru' ? 'Экшен, Открытый мир' : 'Action, Open World'}
                  </p>
                </div>

                <div className={playstationStyles.gameSlide}>
                  <div className={playstationStyles.gameImageContainer}>
                    <Image 
                      src="https://firebasestorage.googleapis.com/v0/b/crm-rent-6beb0.appspot.com/o/allimages%2Fit-takes-two.jpeg?alt=media&token=e8ef6777-a5bd-4aac-8f49-0320738bda34"
                      alt="It Takes Two"
                      className={playstationStyles.gameImage}
                      width={300}
                      height={250}
                      quality={85}
                      loading="lazy"
                    />
                  </div>
                  <h3 className={playstationStyles.gameTitle}>
                    {language === 'ru' ? 'It Takes Two' : 'It Takes Two'}
                  </h3>
                  <p className={playstationStyles.gameGenre}>
                    {language === 'ru' ? 'Кооператив, Платформер' : 'Co-op, Platformer'}
                  </p>
                </div>

                <div className={playstationStyles.gameSlide}>
                  <div className={playstationStyles.gameImageContainer}>
                    <Image 
                      src="https://firebasestorage.googleapis.com/v0/b/crm-rent-6beb0.appspot.com/o/allimages%2Fmk1.jpeg?alt=media&token=0aa5bd98-1b07-4a8b-976a-60e66dff3bdb"
                      alt="Mortal Kombat 1"
                      className={playstationStyles.gameImage}
                      width={300}
                      height={250}
                      quality={85}
                      loading="lazy"
                    />
                  </div>
                  <h3 className={playstationStyles.gameTitle}>
                    {language === 'ru' ? 'Mortal Kombat 1' : 'Mortal Kombat 1'}
                  </h3>
                  <p className={playstationStyles.gameGenre}>
                    {language === 'ru' ? 'Файтинг' : 'Fighting'}
                  </p>
                </div>

                {/* Duplicate set for infinite scroll */}
                <div className={playstationStyles.gameSlide}>
                  <div className={playstationStyles.gameImageContainer}>
                    <Image 
                      src="https://firebasestorage.googleapis.com/v0/b/crm-rent-6beb0.appspot.com/o/allimages%2Fthe_lasr_of_us-two.jpeg?alt=media&token=e7de6eb7-46e4-4158-ab04-f976dff29416"
                      alt="The Last of Us Part II"
                      className={playstationStyles.gameImage}
                      width={300}
                      height={250}
                      quality={85}
                      loading="lazy"
                    />
                  </div>
                  <h3 className={playstationStyles.gameTitle}>
                    {language === 'ru' ? 'The Last of Us Part II' : 'The Last of Us Part II'}
                  </h3>
                  <p className={playstationStyles.gameGenre}>
                    {language === 'ru' ? 'Экшен, Приключения' : 'Action, Adventure'}
                  </p>
                </div>

                <div className={playstationStyles.gameSlide}>
                  <div className={playstationStyles.gameImageContainer}>
                    <Image 
                      src="https://firebasestorage.googleapis.com/v0/b/crm-rent-6beb0.appspot.com/o/allimages%2Ffifa26.jpeg?alt=media&token=99253388-1dd1-4eea-a8e3-fc14da26ca94"
                      alt="FIFA 26"
                      className={playstationStyles.gameImage}
                      width={300}
                      height={250}
                      quality={85}
                      loading="lazy"
                    />
                  </div>
                  <h3 className={playstationStyles.gameTitle}>
                    {language === 'ru' ? 'FIFA 26' : 'FIFA 26'}
                  </h3>
                  <p className={playstationStyles.gameGenre}>
                    {language === 'ru' ? 'Спорт, Футбол' : 'Sports, Football'}
                  </p>
                </div>

                <div className={playstationStyles.gameSlide}>
                  <div className={playstationStyles.gameImageContainer}>
                    <Image 
                      src="https://firebasestorage.googleapis.com/v0/b/crm-rent-6beb0.appspot.com/o/allimages%2Fgod%20of%20war.webp?alt=media&token=a9d2be51-d200-470d-ba5b-bf5f4fbfcd63"
                      alt="God of War Ragnarök"
                      className={playstationStyles.gameImage}
                      width={300}
                      height={250}
                      quality={85}
                      loading="lazy"
                      />
                  </div>
                  <h3 className={playstationStyles.gameTitle}>
                    {language === 'ru' ? 'God of War Ragnarök' : 'God of War Ragnarök'}
                  </h3>
                  <p className={playstationStyles.gameGenre}>
                    {language === 'ru' ? 'Экшен, RPG' : 'Action, RPG'}
                  </p>
                </div>

                <div className={playstationStyles.gameSlide}>
                  <div className={playstationStyles.gameImageContainer}>
                    <Image 
                      src="https://firebasestorage.googleapis.com/v0/b/crm-rent-6beb0.appspot.com/o/allimages%2Fgta6.jpeg?alt=media&token=f0b769fc-a6f0-4e44-a46f-c0292d226af4"
                      alt="GTA 6"
                      className={playstationStyles.gameImage}
                      width={300}
                      height={250}
                      quality={85}
                      loading="lazy"
                    />
                    <div className={playstationStyles.comingSoonBadge}>
                      {language === 'ru' ? 'Скоро' : 'Coming Soon'}
                    </div>
                  </div>
                  <h3 className={playstationStyles.gameTitle}>
                    {language === 'ru' ? 'GTA 6' : 'GTA 6'}
                  </h3>
                  <p className={playstationStyles.gameGenre}>
                    {language === 'ru' ? 'Экшен, Открытый мир' : 'Action, Open World'}
                  </p>
                </div>

                <div className={playstationStyles.gameSlide}>
                  <div className={playstationStyles.gameImageContainer}>
                    <Image 
                      src="https://firebasestorage.googleapis.com/v0/b/crm-rent-6beb0.appspot.com/o/allimages%2Fit-takes-two.jpeg?alt=media&token=e8ef6777-a5bd-4aac-8f49-0320738bda34"
                      alt="It Takes Two"
                      className={playstationStyles.gameImage}
                      width={300}
                      height={250}
                      quality={85}
                      loading="lazy"
                    />
                  </div>
                  <h3 className={playstationStyles.gameTitle}>
                    {language === 'ru' ? 'It Takes Two' : 'It Takes Two'}
                  </h3>
                  <p className={playstationStyles.gameGenre}>
                    {language === 'ru' ? 'Кооператив, Платформер' : 'Co-op, Platformer'}
                  </p>
                </div>

                <div className={playstationStyles.gameSlide}>
                  <div className={playstationStyles.gameImageContainer}>
                    <Image 
                      src="https://firebasestorage.googleapis.com/v0/b/crm-rent-6beb0.appspot.com/o/allimages%2Fmk1.jpeg?alt=media&token=0aa5bd98-1b07-4a8b-976a-60e66dff3bdb"
                      alt="Mortal Kombat 1"
                      className={playstationStyles.gameImage}
                      width={300}
                      height={250}
                      quality={85}
                      loading="lazy"
                      />
                  </div>
                  <h3 className={playstationStyles.gameTitle}>
                    {language === 'ru' ? 'Mortal Kombat 1' : 'Mortal Kombat 1'}
                  </h3>
                  <p className={playstationStyles.gameGenre}>
                    {language === 'ru' ? 'Файтинг' : 'Fighting'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Ratings Section */}
      <section className={`${styles.section} ${styles.sectionGray}`}>
        <div className={styles.sectionContent}>
          <div className={styles.sectionHeader} style={{marginBottom:"0px"}}>
            <h2 className={styles.sectionTitle}>
              {language === 'ru' ? 'Отзывы клиентов' : 'Customer Reviews'}
            </h2>
            <p className={styles.sectionSubtitle} style={{marginBottom:"0px"}}>
              {language === 'ru' 
                ? 'Что говорят наши клиенты о наших услугах' 
                : 'What our customers say about our services'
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
        </div>
      </section>

      {/* PlayStation Booking Modal */}
      <PlaystationBookingModal
        isOpen={isBookingModalOpen}
        onClose={handleCloseModal}
        allPeriods={allPeriods}
      />
      </div>
    </div>
  );
}
