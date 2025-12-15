import { useLanguage } from '../contexts/LanguageContext';
import { getTranslation } from '../locales/translations';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { 
  Home, 
  ArrowLeft, 
  Search,
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import styles from './404.module.css';

const Custom404 = () => {
  const { language } = useLanguage();
  const router = useRouter();

  const handleGoBack = () => {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push('/');
    }
  };

  const handleRefresh = () => {
    window.location.reload();
  };

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        {/* 404 Icon and Number */}
        <div className={styles.errorSection}>
          <div className={styles.errorIcon}>
            <AlertCircle className={styles.icon} />
          </div>
          <h1 className={styles.errorCode}>404</h1>
          <h2 className={styles.errorTitle}>
            {language === 'ru' 
              ? 'Страница не найдена' 
              : 'Page Not Found'
            }
          </h2>
          <p className={styles.errorDescription}>
            {language === 'ru' 
              ? 'К сожалению, запрашиваемая страница не существует или была перемещена.' 
              : 'Sorry, the page you are looking for does not exist or has been moved.'
            }
          </p>
        </div>

        {/* Action Buttons */}
        <div className={styles.actionButtons}>
          <button 
            onClick={handleGoBack}
            className={`${styles.button} ${styles.buttonSecondary}`}
          >
            <ArrowLeft className={styles.buttonIcon} />
            {language === 'ru' ? 'Назад' : 'Go Back'}
          </button>
          
          <Link href="/" className={`${styles.button} ${styles.buttonPrimary}`}>
            <Home className={styles.buttonIcon} />
            {language === 'ru' ? 'На главную' : 'Go Home'}
          </Link>
          
          <button 
            onClick={handleRefresh}
            className={`${styles.button} ${styles.buttonOutline}`}
          >
            <RefreshCw className={styles.buttonIcon} />
            {language === 'ru' ? 'Обновить' : 'Refresh'}
          </button>
        </div>

        {/* Quick Links */}
        <div className={styles.quickLinks}>
          <h3 className={styles.quickLinksTitle}>
            {language === 'ru' ? 'Популярные разделы' : 'Popular Sections'}
          </h3>
          <div className={styles.linksGrid}>
            <Link href="/scooters" className={styles.quickLink}>
              <div className={styles.quickLinkIcon}>🛵</div>
              <div className={styles.quickLinkContent}>
                <span className={styles.quickLinkTitle}>
                  {getTranslation(language, 'scooters')}
                </span>
                <span className={styles.quickLinkDescription}>
                  {language === 'ru' ? 'Аренда скутеров' : 'Scooter rental'}
                </span>
              </div>
            </Link>
            
            <Link href="/cars" className={styles.quickLink}>
              <div className={styles.quickLinkIcon}>🚗</div>
              <div className={styles.quickLinkContent}>
                <span className={styles.quickLinkTitle}>
                  {language === 'ru' ? 'Автомобили' : 'Cars'}
                </span>
                <span className={styles.quickLinkDescription}>
                  {language === 'ru' ? 'Аренда автомобилей' : 'Car rental'}
                </span>
              </div>
            </Link>
            
            <Link href="/playstation" className={styles.quickLink}>
              <div className={styles.quickLinkIcon}>🎮</div>
              <div className={styles.quickLinkContent}>
                <span className={styles.quickLinkTitle}>PS 5</span>
                <span className={styles.quickLinkDescription}>
                  {language === 'ru' ? 'Аренда консоли' : 'Console rental'}
                </span>
              </div>
            </Link>
            
            <Link href="/contacts" className={styles.quickLink}>
              <div className={styles.quickLinkIcon}>📞</div>
              <div className={styles.quickLinkContent}>
                <span className={styles.quickLinkTitle}>
                  {getTranslation(language, 'contact')}
                </span>
                <span className={styles.quickLinkDescription}>
                  {language === 'ru' ? 'Связаться с нами' : 'Get in touch'}
                </span>
              </div>
            </Link>
          </div>
        </div>

        {/* Search Suggestion */}
        {/* <div className={styles.searchSuggestion}>
          <div className={styles.searchIcon}>
            <Search className={styles.icon} />
          </div>
          <div className={styles.searchContent}>
            <h4 className={styles.searchTitle}>
              {language === 'ru' ? 'Не можете найти то, что ищете?' : 'Can\'t find what you\'re looking for?'}
            </h4>
            <p className={styles.searchDescription}>
              {language === 'ru' 
                ? 'Попробуйте использовать поиск или перейдите на главную страницу для просмотра всех доступных услуг.' 
                : 'Try using the search or go to the homepage to browse all available services.'
              }
            </p>
          </div>
        </div> */}
      </div>
    </div>
  );
};

export default Custom404;
