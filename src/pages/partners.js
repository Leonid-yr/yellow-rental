import Head from 'next/head';
import { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import styles from '../pages/index.module.css';
import partnersStyles from '../styles/Partners.module.css';
import AgentAuthModal from '../components/AgentAuthModal';

export async function getStaticProps({ locale }) {
  const pageTitle = locale === 'ru'
    ? 'Партнерская программа | Yellow Rental'
    : 'Partner Program | Yellow Rental';

  const description = locale === 'ru'
    ? 'Станьте агентом Yellow Rental в Таиланде: стабильные выплаты и 10% вознаграждение за клиентов.'
    : 'Become a Yellow Rental partner in Thailand: stable payouts and 10% commissions.';

  return {
    props: {
      seoTitle: pageTitle,
      seoDescription: description,
      locale: locale || 'ru',
    },
    revalidate: 3600,
  };
}

export default function PartnersPage({ seoTitle, seoDescription, locale: pageLocale }) {
  const { language } = useLanguage();
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  const siteUrl = 'https://yellow-rental.com';
  const currentPath = '/partners';
  const currentUrl = `${siteUrl}${currentPath}`;
  const locale = pageLocale === 'ru' ? 'ru_RU' : 'en_US';
  const pageTitle = seoTitle;
  const description = seoDescription;
  const ogImage = `${siteUrl}/og-image.jpg`;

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

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={ogImage} />

        <link rel="canonical" href={pageLocale === 'ru' ? `${siteUrl}${currentPath}` : `${siteUrl}/en${currentPath}`} />
        <link rel="alternate" hrefLang="ru" href={`${siteUrl}${currentPath}`} />
        <link rel="alternate" hrefLang="en" href={`${siteUrl}/en${currentPath}`} />
        <link rel="alternate" hrefLang="x-default" href={`${siteUrl}${currentPath}`} />
        <meta name="theme-color" content="#14b8a6" />
      </Head>

      <div className={styles.container}>
        {/* Hero Section */}
        <section className={`${styles.section} ${styles.sectionWhite}`} style={{paddingBottom:"1rem"}}>
          <div className={styles.sectionContent}>
            <div className={styles.sectionHeader}>
              <h1 className={styles.sectionTitle}>
                {language === 'ru' ? 'Партнерская программа' : 'Partner Program'}
              </h1>
              <p className={styles.sectionSubtitle}>
                {language === 'ru'
                  ? 'Мы давно работаем на рынке Таиланда и активно сотрудничаем с агентами, стабильно выплачивая вознаграждение.'
                  : 'We have been operating in Thailand for years and actively work with agents, paying commissions reliably.'}
              </p>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className={`${styles.section} ${styles.sectionGray}`} style={{paddingTop:'2.5rem'}}>
          <div className={styles.sectionContent}>
            <div className={partnersStyles.cardGrid}>
              <div className={partnersStyles.infoCard}>
                <h2 className={partnersStyles.cardTitle}>
                  {language === 'ru' ? 'Как это работает' : 'How it works'}
                </h2>
                <ul className={partnersStyles.list}>
                  <li>
                    {language === 'ru' ? 'Зарегистрируйтесь как агент' : 'Register as an agent'}
                  </li>
                  <li>
                    {language === 'ru' ? 'Получите уникальную ссылку' : 'Get your unique referral link'}
                  </li>
                  <li>
                    {language === 'ru'
                      ? 'Получайте вознаграждение 10% от суммы аренды скутера или PS5 за всех клиентов, которые перейдут по вашей ссылке и в течение месяца забронируют, а затем арендуют скутер или PS5'
                      : 'Earn 10% of the scooter or PS5 rental amount for all customers who follow your link and within 30 days book and then rent a scooter or PS5'}
                  </li>
                  <li>
                    {language === 'ru'
                      ? 'Выплата вознаграждения производится после оплаты аренды клиентом'
                      : 'Commissions are paid after the client completes payment for the rental'}
                  </li>
                  <li>
                    {language === 'ru'
                      ? 'В личном кабинете агента отображаются все бронирования и оплаты клиентов с расчетом вознаграждения'
                      : 'Your agent dashboard shows all bookings and client payments with commission calculations'}
                  </li>
                  <li>
                    {language === 'ru'
                      ? 'Выплата вознаграждения производится в любой удобной валюте'
                      : 'Commissions can be paid in any convenient currency'}
                  </li>
                </ul>

                <div className={partnersStyles.ctaArea}>
                  <button className={partnersStyles.ctaButton} onClick={() => setIsAuthOpen(true)}>
                    {language === 'ru' ? 'Стать агентом' : 'Become a partner'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
        <AgentAuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
      </div>
    </div>
  );
}


