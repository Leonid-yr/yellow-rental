import { useState } from 'react';
import Head from 'next/head';
import { useLanguage } from '../contexts/LanguageContext';
import { getTranslation } from '../locales/translations';
import OwnerRegistrationModal from '../components/OwnerRegistrationModal';
import styles from './index.module.css';
import vehicleStyles from './vehicle-rental.module.css';

import { 
  Award,
  Car, 
  Bike, 
  Shield, 
  FileText, 
  Truck, 
  Users, 
  CheckCircle,
  Star,
  Phone,
  Mail,
  MapPin
} from 'lucide-react';

export default function VehicleRentalPage() {
  const { language } = useLanguage();
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const pageTitle = language === 'ru' 
    ? 'Сдать транспорт в аренду | Yellow Rental' 
    : 'Rent Your Vehicle | Yellow Rental';
  
  const description = language === 'ru' 
    ? 'Сдайте свой автомобиль, скутер или мотоцикл в аренду через наш сервис. Посреднические услуги по аренде транспорта на Пхукете.'
    : 'Rent out your car, scooter or motorcycle through our service. Vehicle rental brokerage services in Phuket.';

  const handleRegistration = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const services = [
    {
      icon: <Shield size={24} />,
      title: language === 'ru' ? 'Правовая поддержка' : 'Legal Support',
      description: language === 'ru' 
        ? 'Все услуги оказываем в рамках действующего законодательства королевства Таиланд'
        : 'All services provided in accordance with the laws of the Kingdom of Thailand'
    },
    {
      icon: <FileText size={24} />,
      title: language === 'ru' ? 'Документы' : 'Documentation',
      description: language === 'ru' 
        ? 'Самостоятельно осуществляем подготовку всех необходимых документов'
        : 'We independently prepare all necessary documentation'
    },
    {
      icon: <Truck size={24} />,
      title: language === 'ru' ? 'Доставка и забор' : 'Pickup & Delivery',
      description: language === 'ru' 
        ? 'Осуществляем доставку и забор транспортного средства от владельца до клиента'
        : 'We provide pickup and delivery of vehicles from owner to client'
    },
    // {
    //   icon: <Users size={24} />,
    //   title: language === 'ru' ? 'Полное сопровождение' : 'Full Support',
    //   description: language === 'ru' 
    //     ? 'С полным сопровождением на всех этапах аренды'
    //     : 'With full support at all stages of rental'
    // },
    {
      icon: <Award size={24} />,
      title: language === 'ru' ? 'Расчеты' : 'Payments',
      description: language === 'ru' 
        ? 'Все расчеты с клиентом осуществляются через нашу компанию'
        : 'All payments with clients are processed through our company'
    }
  ];

  const requirements = [
    {
      icon: <Car size={20} />,
      text: language === 'ru' ? 'Автомобиль любого типа' : 'Any type of car'
    },
    {
      icon: <Bike size={20} />,
      text: language === 'ru' ? 'Скутер или мотоцикл' : 'Scooter or motorcycle'
    },
    {
      icon: <Shield size={20} />,
      text: language === 'ru' ? 'Объем двигателя более 300 см³' : 'Engine displacement over 300cc'
    }
  ];

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
        <meta name="description" content={description} />
        <meta name="keywords" content={language === 'ru' 
          ? 'сдать транспорт аренда, посреднические услуги аренда, аренда автомобиля пхукет, сдать скутер аренда'
          : 'rent out vehicle, vehicle rental brokerage, car rental phuket, scooter rental phuket'
        } />
        <meta name="robots" content="index, follow" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        
        {/* Open Graph */}
        <meta property="og:type" content="website" />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content="https://yellow-rental.com/vehicle-rental" />
        <meta property="og:site_name" content="Yellow Ride Rental co.,ltd" />
        
        {/* Canonical URL */}
        <link rel="canonical" href="https://yellow-rental.com/vehicle-rental" />
      </Head>

      <div className={styles.container}>
        {/* Hero Section */}
        <section id="scooters-section" className={`${styles.section}`} style={{paddingBottom:"0.5rem"}}>
        <div className={styles.sectionContent}>
          <div className={styles.sectionHeader}>
            <h1 className={styles.sectionTitle} style={{lineHeight:"1.1", marginBottom:"1rem"}}>
                  {language === 'ru' ? 'Сдать собственный транспорт в аренду' : 'Rent Out Your Vehicle'}
                </h1>
                <p className={styles.sectionSubtitle} style={{marginBottom:"0px"}}>
                  {language === 'ru' 
                    ? 'Посреднические услуги по предоставлению в аренду транспортных средств'
                    : 'Brokerage services for renting out private vehicles'
                  }
                </p>
              </div>
            </div>
        </section>

        {/* About Section */}
        <section className={`${styles.section} ${styles.sectionGray}`} style={{paddingTop:"0.5rem"}}>
          <div className={styles.sectionContent}>
            
            <div className={vehicleStyles.aboutCard}>
            <div className={styles.sectionHeader} style={{ paddingBottom:"2rem", borderBottom:"1px solid #e5e7eb"}}>
              <h2 className={styles.sectionTitle}>
                {language === 'ru' ? 'О нашей компании' : 'About Our Company'}
              </h2>
              <p className={styles.sectionSubtitle}>
                {language === 'ru' 
                  ? 'Надежный партнер в сфере аренды транспорта на Пхукете'
                  : 'Reliable partner in vehicle rental in Phuket'
                }
              </p>
            </div>
              <div className={vehicleStyles.aboutGrid}>
                <div className={vehicleStyles.aboutItem}>
                  <h3 className={vehicleStyles.aboutItemTitle}>
                    <Star size={24} color="#10b981"  />
                    {language === 'ru' ? 'Опыт работы' : 'Experience'}
                  </h3>
                  <p className={vehicleStyles.aboutItemText}>
                    {language === 'ru' 
                      ? 'Более 3 лет успешной работы на рынке Таиланда. За это время мы зарекомендовали себя как надежный партнер для владельцев транспорта.'
                      : 'Over 3 years of successful work in the Thai market. During this time, we have established ourselves as a reliable partner for vehicle owners.'
                    }
                  </p>
                </div>
                
                <div className={vehicleStyles.aboutItem}>
                  <h3 className={vehicleStyles.aboutItemTitle}>
                    <Users size={24} color="#10b981" />
                    {language === 'ru' ? 'Команда' : 'Team'}
                  </h3>
                  <p className={vehicleStyles.aboutItemText}>
                    {language === 'ru' 
                      ? 'Штат компании полностью укомплектован тайскими сотрудниками, менеджерами, говорящими на русском и английском языках.'
                      : 'Our company staff is fully staffed with Thai employees, managers who speak Russian and English.'
                    }
                  </p>
                </div>
              </div>
              
              <div className={vehicleStyles.aboutHighlight}>
                <p className={vehicleStyles.aboutHighlightText}>
                  {language === 'ru' 
                    ? 'Мы располагаем собственным парком из более чем 100 единиц техники и помогаем владельцам сдавать свои транспортные средства в аренду — владельцу нужно лишь передать транспорт нашему сотруднику и получить оплату за аренду.'
                    : 'We have our own fleet of over 100 vehicles and help vehicle owners rent out their vehicles — the owner only needs to hand over the vehicle to our employee and receive payment for the rental.'
                  }
                </p>
                {/* <div className={vehicleStyles.aboutHighlightFooter}>
                  <Star size={20} fill="currentColor" />
                  <span>
                    {language === 'ru' ? 'Более 100 единиц техники в парке' : 'Over 100 vehicles in our fleet'}
                  </span>
                </div> */}
              </div>
            </div>
          </div>
        </section>

        {/* Requirements Section */}
        <section className={`${styles.section} ${styles.sectionWhite}`} style={{paddingBottom:"3rem"}}>
          <div className={styles.sectionContent}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>
                {language === 'ru' ? 'Требования к транспорту' : 'Vehicle Requirements'}
              </h2>
              <p className={styles.sectionSubtitle}>
                {language === 'ru' 
                  ? 'Мы принимаем следующие типы транспортных средств'
                  : 'We accept the following types of vehicles'
                }
              </p>
            </div>
            
            <div className={vehicleStyles.requirementsGrid}>
              {/* Cars Section */}
              <div className={`${vehicleStyles.requirementsCard} ${vehicleStyles.requirementsCardCars}`}>
                <div className={vehicleStyles.requirementsHeader}>
                  <div className={`${vehicleStyles.requirementsIcon} ${vehicleStyles.requirementsIconCars}`}>
                    <Car size={24} color="white" />
                  </div>
                  <h3 className={vehicleStyles.requirementsTitle}>
                    {language === 'ru' ? 'Автомобили' : 'Cars'}
                  </h3>
                </div>
                <p className={vehicleStyles.requirementsText}>
                  {language === 'ru' 
                    ? 'Автомобили любого типа: седаны, хэтчбеки, кроссоверы, внедорожники, минивэны и другие.'
                    : 'Cars of any type: sedans, hatchbacks, crossovers, SUVs, minivans and others.'
                  }
                </p>
              </div>

              {/* Scooters & Motorcycles Section */}
              <div className={`${vehicleStyles.requirementsCard} ${vehicleStyles.requirementsCardScooters}`}>
                <div className={vehicleStyles.requirementsHeader}>
                  <div className={`${vehicleStyles.requirementsIcon} ${vehicleStyles.requirementsIconScooters}`}>
                    <Bike size={24} color="white" />
                  </div>
                  <h3 className={vehicleStyles.requirementsTitle}>
                    {language === 'ru' ? 'Скутеры и мотоциклы' : 'Scooters & Motorcycles'}
                  </h3>
                </div>
                <p className={vehicleStyles.requirementsText}>
                  {language === 'ru' 
                    ? 'Скутеры и мотоциклы с объемом двигателя более 300 см³, популярных моделей, Honda, Yamaha, Suzuki и другие.'
                    : 'Scooters and motorcycles with engine displacement over 300cc, popular models, Honda, Yamaha, Suzuki and other.'
                  }
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Services Section */}
        <section className={`${styles.section} ${styles.sectionGray}`}>
          <div className={styles.sectionContent}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>
                {language === 'ru' ? 'Наши услуги' : 'Our Services'}
              </h2>
              <p className={styles.sectionSubtitle}>
                {language === 'ru' 
                  ? 'Полный спектр посреднических услуг'
                  : 'Full range of brokerage services'
                }
              </p>
            </div>
            
            <div className={vehicleStyles.servicesGrid}>
              {services.map((service, index) => (
                <div key={index} className={vehicleStyles.serviceCard}>
                  <div className={vehicleStyles.serviceIcon}>
                    {service.icon}
                  </div>
                  <h3 className={vehicleStyles.serviceTitle}>
                    {service.title}
                  </h3>
                  <p className={vehicleStyles.serviceText}>
                    {service.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>


        {/* Registration Section */}
        <section className={`${styles.section} ${styles.sectionGray}`} style={{paddingBottom:"1rem"}}>
        <div className={styles.sectionContent}>
          <div className={styles.sectionHeader}>
                {/* <div className={vehicleStyles.registrationStars}>
                  <Star size={24} className={vehicleStyles.registrationStar} fill="currentColor" />
                  <Star size={24} className={vehicleStyles.registrationStar} fill="currentColor" />
                  <Star size={24} className={vehicleStyles.registrationStar} fill="currentColor" />
                </div> */}
                
                <h2 className={styles.sectionTitle}>
                  {language === 'ru' ? 'Готовы сдать свой транспорт?' : 'Ready to Rent Out Your Vehicle?'}
                </h2>
                <p className={styles.sectionSubtitle} style={{marginBottom:"2.5rem"}}>
                  {language === 'ru' 
                    ? 'Зарегистрируйтесь и начните зарабатывать.'
                    : 'Register and start earning.'
                  }
                </p>
                <button 
                  onClick={handleRegistration}
                  className={vehicleStyles.registrationButton}
                >
                  {language === 'ru' ? 'Зарегистрироваться' : 'Register Now'}
                </button>
            </div>
          </div>
        </section>

        {/* Contact Section */}
        {/* <section className={`${styles.section} ${styles.sectionWhite}`}>
          <div className={styles.sectionContent}>
            <div className={vehicleStyles.contactSection}>
              <div className={vehicleStyles.contactHeader}>
                <div className={vehicleStyles.contactIcon}>
                  <Phone size={32} color="white" />
                </div>
                <h3 className={vehicleStyles.contactTitle}>
                  {language === 'ru' ? 'Свяжитесь с нами' : 'Get in Touch'}
                </h3>
              </div>
              
              <p className={vehicleStyles.contactText}>
                {language === 'ru' 
                  ? 'Для получения подробной информации о наших услугах и условиях сотрудничества, свяжитесь с нами любым удобным способом.'
                  : 'For detailed information about our services and cooperation terms, contact us in any convenient way.'
                }
              </p>
              
              <a 
                href="/contacts"
                className={vehicleStyles.contactButton}
              >
                {language === 'ru' ? 'Перейти к контактам' : 'Go to Contacts'}
              </a>
            </div>
          </div>
        </section> */}
      </div>
      
      {/* Owner Registration Modal */}
      <OwnerRegistrationModal 
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />
    </>
  );
}
