import { useLanguage } from '../contexts/LanguageContext';
import { MessageCircle, Send, Instagram, Users, MapPin, Phone, Mail, Clock } from 'lucide-react';
import Head from 'next/head';
import Image from 'next/image';
import styles from '../pages/index.module.css';
import contactsStyles from '../styles/Contacts.module.css';

export async function getStaticProps({ locale }) {
  const pageTitle = locale === 'ru'
    ? 'Контакты | Yellow Rental - Аренда на Пхукете'
    : 'Contacts | Yellow Rental - Rental in Phuket';

  const description = locale === 'ru'
    ? 'Свяжитесь с нами для аренды скутеров, автомобилей и PlayStation 5 на Пхукете. WhatsApp, Telegram, Instagram. Доставка по всему острову.'
    : 'Contact us for scooter, car and PlayStation 5 rental in Phuket. WhatsApp, Telegram, Instagram. Island-wide delivery.';

  return {
    props: {
      seoTitle: pageTitle,
      seoDescription: description,
      locale: locale || 'ru',
    },
    revalidate: 3600,
  };
}

export default function ContactsPage({ seoTitle, seoDescription, locale: pageLocale }) {
  const { language } = useLanguage();

  const contacts = [
    {
      name: 'WhatsApp',      description: language === 'ru' ? 'Быстрые сообщения и звонки' : 'Quick messages and calls',
      icon: <MessageCircle size={24} />,
      url: 'https://api.whatsapp.com/send/?phone=66917957833&text&type=phone_number&app_absent=0',
      color: '#25D366',
      description: language === 'ru' ? 'Быстрые сообщения и звонки' : 'Quick messages and calls'
    },
    {
      name: 'Telegram',
      icon: <Send size={24} />,
      url: 'https://t.me/yellow_rental',
      color: '#0088cc',
      description: language === 'ru' ? 'Сообщения и голосовые вызовы' : 'Messages and voice calls'
    },
    {
      name: 'Max',
      icon: <Image src="/max1.png" alt="Max" width={24} height={24} />,
      url: 'https://max.ru/u/f9LHodD0cOLn8PHmIHNdsvsmUyT_fnV7q0F0JD9LS-uvoFAZaTYwhvT8VX8',
      color: '#7C3AED',
      description: language === 'ru' ? 'Голосовые вызовы и сообщения' : 'Voice calls and messages'
    },
    {
      name: 'Messenger',
      icon: <MessageCircle size={24} />,
      url: 'https://m.me/yellowbike.phuket',
      color: '#006AFF',
      description: language === 'ru' ? 'Facebook Messenger' : 'Facebook Messenger'
    },
    {
      name: 'Instagram',
      icon: <Instagram size={24} />,
      url: 'https://instagram.com/rent.motorbike.phuket/',
      color: '#E4405F',
      description: language === 'ru' ? 'Фото и видео наших услуг' : 'Photos and videos of our services'
    },
    {
      name: 'VK',
      icon: <Users size={24} />,
      url: 'https://vk.com/rent.motorbike.phuket',
      color: '#0077FF',
      description: language === 'ru' ? 'Группа ВКонтакте' : 'VKontakte group'
    }
  ];

  // SEO variables
  const siteUrl = 'https://yellow-rental.com';
  const currentPath = '/contacts';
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
        <meta property="og:image:alt" content={language === 'ru' ? 'Контакты Yellow Rental' : 'Yellow Rental Contacts'} />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={ogImage} />

        <link rel="canonical" href={pageLocale === 'ru' ? `${siteUrl}${currentPath}` : `${siteUrl}/en${currentPath}`} />
        <link rel="alternate" hrefLang="ru" href={`${siteUrl}${currentPath}`} />
        <link rel="alternate" hrefLang="en" href={`${siteUrl}/en${currentPath}`} />
        <link rel="alternate" hrefLang="x-default" href={`${siteUrl}${currentPath}`} />

        <meta name="theme-color" content="#14b8a6" />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'ContactPage',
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
              },
              address: {
                '@type': 'PostalAddress',
                streetAddress: 'No. 18/75, Village No.1 Kathu Sub-district',
                addressLocality: 'Kathu District',
                addressRegion: 'Phuket Province',
                addressCountry: 'TH'
              },
              contactPoint: [
                {
                  '@type': 'ContactPoint',
                  telephone: '+66-91-795-7833',
                  contactType: 'customer service',
                  availableLanguage: ['Russian', 'English', 'Thai'],
                  areaServed: 'Phuket, Thailand'
                }
              ],
              sameAs: [
                'https://instagram.com/rent.motorbike.phuket/',
                'https://vk.com/rent.motorbike.phuket',
                'https://t.me/yellow_rental',
                'https://m.me/yellowbike.phuket'
              ]
            },
            mainEntity: {
              '@type': 'Organization',
              name: 'Yellow Ride Rental co.,ltd',
              description: language === 'ru' 
                ? 'Аренда скутеров, автомобилей и PlayStation 5 на Пхукете'
                : 'Scooter, car and PlayStation 5 rental in Phuket',
              address: {
                '@type': 'PostalAddress',
                streetAddress: 'No. 18/75, Village No.1 Kathu Sub-district',
                addressLocality: 'Kathu District',
                addressRegion: 'Phuket Province',
                addressCountry: 'TH'
              },
              openingHours: 'Mo-Su 09:00-20:00',
              telephone: '+66-91-795-7833'
            }
          }) }}
        />
      </Head>

      <div className={styles.container}>
      {/* Hero Section */}
      <section className={`${styles.section} ${styles.sectionWhite}`} style={{paddingBottom:"1rem"}}>
        <div className={styles.sectionContent}>
          <div className={styles.sectionHeader}>
            <h1 className={styles.sectionTitle}>
              {language === 'ru' ? 'Контакты' : 'Contacts'}
            </h1>
            <p className={styles.sectionSubtitle}>
              {language === 'ru' 
                ? 'Свяжитесь с нами любым удобным способом. Мы всегда готовы помочь!' 
                : 'Contact us in any convenient way. We are always ready to help!'
              }
            </p>
          </div>
        </div>
      </section>

      {/* Contacts Section */}
      <section className={`${styles.section} ${styles.sectionGray}`} style={{paddingTop:"1rem"}}>
        <div className={styles.sectionContent}>
          <div className={contactsStyles.contactsContainer}>
            <div className={contactsStyles.contactsGrid}>
              {contacts.map((contact, index) => (
                <a
                  key={index}
                  href={contact.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={contactsStyles.contactCard}
                  style={{ '--contact-color': contact.color }}
                >
                  <div className={contactsStyles.contactIcon}>
                    {contact.icon}
                  </div>
                  <div className={contactsStyles.contactInfo}>
                    <h3 className={contactsStyles.contactName}>
                      {contact.name}
                    </h3>
                    <p className={contactsStyles.contactDescription}>
                      {contact.description}
                    </p>
                  </div>
                  <div className={contactsStyles.contactArrow}>
                    →
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Location Section */}
      <section className={`${styles.section} ${styles.sectionWhite}`}>
        <div className={styles.sectionContent}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>
              {language === 'ru' ? 'Наше местоположение' : 'Our Location'}
            </h2>
            <p className={styles.sectionSubtitle}>
              {language === 'ru' 
                ? 'Мы находимся на Пхукете и обслуживаем весь остров' 
                : 'We are located in Phuket and serve the entire island'
              }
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
      {/* <section className={`${styles.section} ${styles.sectionGray}`}>
        <div className={styles.sectionContent}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>
              {language === 'ru' ? 'Готовы забронировать?' : 'Ready to Book?'}
            </h2>
            <p className={styles.sectionSubtitle}>
              {language === 'ru' 
                ? 'Выберите удобный способ связи и мы поможем вам выбрать идеальный транспорт' 
                : 'Choose a convenient way to contact us and we will help you choose the perfect transport'
              }
            </p>
          </div>
          
          <div className={contactsStyles.ctaButtons}>
            <a 
              href="https://api.whatsapp.com/send/?phone=66917957833&text&type=phone_number&app_absent=0"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.btnPrimary}
            >
              <MessageCircle size={20} />
              {language === 'ru' ? 'Написать в WhatsApp' : 'Write to WhatsApp'}
            </a>
            <a 
              href="https://t.me/yellow_rental"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.btnSecondary}
            >
              <Send size={20} />
              {language === 'ru' ? 'Написать в Telegram' : 'Write to Telegram'}
            </a>
          </div>
        </div>
      </section> */}
      </div>
    </div>
  );
}
