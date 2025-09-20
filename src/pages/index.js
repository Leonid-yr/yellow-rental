import { useState, useEffect } from 'react';
// import Header from '../components/Header';
// import ScooterCard from '../components/ScooterCard';
import HomeScooterCard from '../components/HomeScooterCard';
import PageLoader from '../components/PageLoader';
import { useLanguage } from '../contexts/LanguageContext';
import { getTranslation } from '../locales/translations';
import { api } from '../utils/api';
import styles from './index.module.css';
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

export default function Home() {
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState('featured');
  const [scooters, setScooters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Функция для получения уникальных скутеров по brand+model
  const fetchUniqueScooters = async () => {
    try {
      setLoading(true);
      const response = await api.getBikes();
      
      if (response.success) {
        const bikes = response.data;
        
        // Фильтруем скутеры с валидными данными
        const validScooters = bikes.filter(item => 
          item.addBike &&
          item.addBike.brand &&
          item.addBike.model &&
          item.addBike.cantRent !== true &&
          item.addBike.sell !== true &&
          // Исключаем определенные бренды
          !['Playstation', 'Suzuki', 'Nissan', 'Mitsubishi'].includes(item.addBike.brand.trim())
        );
        
        // Создаем Map для хранения уникальных скутеров по brand+model
        const uniqueScootersMap = new Map();
        
        validScooters.forEach(scooter => {
          const brand = scooter.addBike.brand.trim();
          const model = scooter.addBike.model.trim();
          const key = `${brand} ${model}`;
          
          // Если такого скутера еще нет, добавляем его
          if (!uniqueScootersMap.has(key)) {
            uniqueScootersMap.set(key, scooter);
          }
        });
        
        // Преобразуем Map обратно в массив
        const uniqueScooters = Array.from(uniqueScootersMap.values());
        
        setScooters(uniqueScooters);
        console.log('✅ Unique scooters loaded:', uniqueScooters.length);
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
  );
}
