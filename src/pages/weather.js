import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { api } from '../utils/api';
import MonthlyWeatherChart from '../components/MonthlyWeatherChart';
import { 
  Cloud, 
  Sun, 
  CloudRain, 
  Wind, 
  Droplets, 
  Thermometer, 
  Waves,
  Loader2,
  CloudDrizzle,
  CloudSnow,
  CloudLightning,
  CloudFog,
  CloudSun
} from 'lucide-react';
import styles from './weather.module.css';
import indexStyles from './index.module.css';

export async function getStaticProps({ locale }) {
  const pageTitle = locale === 'ru'
    ? 'Погода на Пхукете | Yellow Rental'
    : 'Weather in Phuket | Yellow Rental';

  const description = locale === 'ru'
    ? 'Актуальная погода на Пхукете, прогноз на 7 дней и температура воды. Планируйте свой отдых с Yellow Rental.'
    : 'Current weather in Phuket, 7-day forecast and water temperature. Plan your vacation with Yellow Rental.';

  return {
    props: {
      seoTitle: pageTitle,
      seoDescription: description,
      locale: locale || 'ru',
    },
    revalidate: 3600, // Revalidate every hour
  };
}

// Weather code to icon and color mapping
const getWeatherIcon = (code, className = '') => {
  // WMO Weather interpretation codes
  if (code === 0) {
    return <Sun size={32} className={className} style={{ color: '#f59e0b' }} />; // Clear sky - золотистый
  }
  if (code >= 1 && code <= 3) {
    return <CloudSun size={32} className={className} style={{ color: '#f59e0b' }} />; // Partly cloudy - золотистое солнце из-за тучи
  }
  if (code >= 45 && code <= 48) {
    return <CloudFog size={32} className={className} style={{ color: '#cbd5e1' }} />; // Fog - светло-серый
  }
  if (code >= 51 && code <= 67) {
    return <CloudDrizzle size={32} className={className} style={{ color: '#3b82f6' }} />; // Drizzle, rain - синий
  }
  if (code >= 71 && code <= 77) {
    return <CloudSnow size={32} className={className} style={{ color: '#bfdbfe' }} />; // Snow - светло-голубой
  }
  if (code >= 80 && code <= 82) {
    return <CloudRain size={32} className={className} style={{ color: '#2563eb' }} />; // Rain showers - темно-синий
  }
  if (code >= 85 && code <= 86) {
    return <CloudSnow size={32} className={className} style={{ color: '#dbeafe' }} />; // Snow showers - очень светло-голубой
  }
  if (code >= 95 && code <= 99) {
    return <CloudLightning size={32} className={className} style={{ color: '#7c3aed' }} />; // Thunderstorm - фиолетовый
  }
  return <Cloud size={32} className={className} style={{ color: '#94a3b8' }} />;
};

// Get weather icon color class for CSS
const getWeatherIconColorClass = (code) => {
  if (code === 0) return 'weatherIconSun'; // Clear sky
  if (code >= 1 && code <= 3) return 'weatherIconCloud'; // Partly cloudy
  if (code >= 45 && code <= 48) return 'weatherIconFog'; // Fog
  if (code >= 51 && code <= 67) return 'weatherIconRain'; // Drizzle, rain
  if (code >= 71 && code <= 77) return 'weatherIconSnow'; // Snow
  if (code >= 80 && code <= 82) return 'weatherIconHeavyRain'; // Rain showers
  if (code >= 85 && code <= 86) return 'weatherIconSnow'; // Snow showers
  if (code >= 95 && code <= 99) return 'weatherIconThunder'; // Thunderstorm
  return 'weatherIconCloud';
};

// Get border color for weather summary based on weather code
const getWeatherBorderColor = (code) => {
  if (code === 0) return '#f59e0b'; // Clear sky - золотистый
  if (code >= 1 && code <= 3) return '#f59e0b'; // Partly cloudy - золотистый (солнце)
  if (code >= 45 && code <= 48) return '#cbd5e1'; // Fog - светло-серый
  if (code >= 51 && code <= 67) return '#3b82f6'; // Drizzle, rain - синий
  if (code >= 71 && code <= 77) return '#bfdbfe'; // Snow - светло-голубой
  if (code >= 80 && code <= 82) return '#2563eb'; // Rain showers - темно-синий
  if (code >= 85 && code <= 86) return '#dbeafe'; // Snow showers - очень светло-голубой
  if (code >= 95 && code <= 99) return '#7c3aed'; // Thunderstorm - фиолетовый
  return '#94a3b8'; // Default - серо-голубой
};

// Get background gradient for weather summary based on weather code
const getWeatherBackgroundGradient = (code) => {
  if (code === 0) {
    return 'linear-gradient(135deg, rgba(245, 158, 11, 0.12) 0%, rgba(251, 191, 36, 0.08) 100%)'; // Clear sky - золотистый
  }
  if (code >= 1 && code <= 3) {
    return 'linear-gradient(135deg, rgba(251, 191, 36, 0.12) 0%, rgba(245, 158, 11, 0.08) 30%, rgba(148, 163, 184, 0.08) 70%, rgba(203, 213, 225, 0.05) 100%)'; // Partly cloudy - золотисто-серый
  }
  if (code >= 45 && code <= 48) {
    return 'linear-gradient(135deg, rgba(203, 213, 225, 0.12) 0%, rgba(226, 232, 240, 0.08) 100%)'; // Fog - светло-серый
  }
  if (code >= 51 && code <= 67) {
    return 'linear-gradient(135deg, rgba(59, 130, 246, 0.12) 0%, rgba(96, 165, 250, 0.08) 100%)'; // Drizzle, rain - синий
  }
  if (code >= 71 && code <= 77) {
    return 'linear-gradient(135deg, rgba(191, 219, 254, 0.12) 0%, rgba(219, 234, 254, 0.08) 100%)'; // Snow - светло-голубой
  }
  if (code >= 80 && code <= 82) {
    return 'linear-gradient(135deg, rgba(37, 99, 235, 0.15) 0%, rgba(59, 130, 246, 0.1) 100%)'; // Rain showers - темно-синий
  }
  if (code >= 85 && code <= 86) {
    return 'linear-gradient(135deg, rgba(219, 234, 254, 0.12) 0%, rgba(239, 246, 255, 0.08) 100%)'; // Snow showers - очень светло-голубой
  }
  if (code >= 95 && code <= 99) {
    return 'linear-gradient(135deg, rgba(124, 58, 237, 0.12) 0%, rgba(167, 139, 250, 0.08) 100%)'; // Thunderstorm - фиолетовый
  }
  return 'linear-gradient(135deg, rgba(148, 163, 184, 0.12) 0%, rgba(203, 213, 225, 0.08) 100%)'; // Default - серо-голубой
};

const getWeatherDescription = (code, language) => {
  if (code === 0) return language === 'ru' ? 'Ясно' : 'Clear';
  if (code >= 1 && code <= 3) return language === 'ru' ? 'Облачно' : 'Cloudy';
  if (code >= 45 && code <= 48) return language === 'ru' ? 'Туман' : 'Foggy';
  if (code >= 51 && code <= 67) return language === 'ru' ? 'Дождь' : 'Rainy';
  if (code >= 71 && code <= 77) return language === 'ru' ? 'Снег' : 'Snow';
  if (code >= 80 && code <= 82) return language === 'ru' ? 'Ливень' : 'Showers';
  if (code >= 95 && code <= 99) return language === 'ru' ? 'Гроза' : 'Thunderstorm';
  return language === 'ru' ? 'Облачно' : 'Cloudy';
};

const getWeatherConditionText = (code, language) => {
  if (code === 0) return language === 'ru' ? 'ясно' : 'clear';
  if (code >= 1 && code <= 3) return language === 'ru' ? 'облачно' : 'cloudy';
  if (code >= 45 && code <= 48) return language === 'ru' ? 'туманно' : 'foggy';
  if (code >= 51 && code <= 67) return language === 'ru' ? 'идет дождь' : 'raining';
  if (code >= 71 && code <= 77) return language === 'ru' ? 'идет снег' : 'snowing';
  if (code >= 80 && code <= 82) return language === 'ru' ? 'ливень' : 'showers';
  if (code >= 95 && code <= 99) return language === 'ru' ? 'гроза' : 'thunderstorm';
  return language === 'ru' ? 'облачно' : 'cloudy';
};

const getTemperatureDescription = (temp, language) => {
  if (language === 'ru') {
    if (temp >= 35) return 'очень жарко';
    if (temp >= 30) return 'жарко';
    if (temp >= 25) return 'тепло';
    if (temp >= 20) return 'комфортно';
    if (temp >= 15) return 'прохладно';
    return 'холодно';
  } else {
    if (temp >= 35) return 'very hot';
    if (temp >= 30) return 'hot';
    if (temp >= 25) return 'warm';
    if (temp >= 20) return 'comfortable';
    if (temp >= 15) return 'cool';
    return 'cold';
  }
};

const getWindDescription = (windSpeed, language) => {
  if (language === 'ru') {
    if (windSpeed >= 50) return 'очень сильный ветер';
    if (windSpeed >= 30) return 'сильный ветер';
    if (windSpeed >= 15) return 'умеренный ветер';
    if (windSpeed >= 5) return 'легкий ветер';
    return 'почти безветренно';
  } else {
    if (windSpeed >= 50) return 'very strong wind';
    if (windSpeed >= 30) return 'strong wind';
    if (windSpeed >= 15) return 'moderate wind';
    if (windSpeed >= 5) return 'light wind';
    return 'almost calm';
  }
};

const getWaterTemperatureDescription = (waterTemp, language) => {
  if (language === 'ru') {
    if (waterTemp >= 30) return 'вода очень теплая';
    if (waterTemp >= 28) return 'вода теплая';
    if (waterTemp >= 26) return 'вода комфортная';
    if (waterTemp >= 24) return 'вода прохладная';
    return 'вода холодная';
  } else {
    if (waterTemp >= 30) return 'water is very warm';
    if (waterTemp >= 28) return 'water is warm';
    if (waterTemp >= 26) return 'water is comfortable';
    if (waterTemp >= 24) return 'water is cool';
    return 'water is cold';
  }
};

// Get current date and time in Phuket (Asia/Bangkok timezone, UTC+7)
const getPhuketDateTime = (language) => {
  const now = new Date();
  
  if (language === 'ru') {
    const date = now.toLocaleDateString('ru-RU', { 
      day: 'numeric', 
      month: 'long',
      year: 'numeric',
      timeZone: 'Asia/Bangkok'
    });
    const time = now.toLocaleTimeString('ru-RU', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false,
      timeZone: 'Asia/Bangkok'
    });
    return { date, time };
  } else {
    const date = now.toLocaleDateString('en-US', { 
      day: 'numeric', 
      month: 'long',
      year: 'numeric',
      timeZone: 'Asia/Bangkok'
    });
    const time = now.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false,
      timeZone: 'Asia/Bangkok'
    });
    return { date, time };
  }
};

const generateWeatherSummary = (current, waterTemp, language) => {
  const condition = getWeatherConditionText(current.weathercode, language);
  const airTemp = Math.round(current.temperature);
  const windSpeed = Math.round(current.windspeed);
  const tempDesc = getTemperatureDescription(airTemp, language);
  const windDesc = getWindDescription(windSpeed, language);
  
  if (language === 'ru') {
    let summary = `Сейчас на Пхукете ${condition}`;
    
    // Добавляем описание температуры
    if (tempDesc === 'очень жарко' || tempDesc === 'жарко') {
      summary += ` и ${tempDesc} — около ${airTemp}°C`;
    } else if (tempDesc === 'тепло') {
      summary += ` и ${tempDesc} — около ${airTemp}°C`;
    } else if (tempDesc === 'комфортно') {
      summary += ` и ${tempDesc} — около ${airTemp}°C`;
    } else if (tempDesc === 'прохладно') {
      summary += ` и ${tempDesc} — около ${airTemp}°C`;
    } else {
      summary += ` — около ${airTemp}°C`;
    }
    
    summary += '. ';
    
    // Описание ветра
    if (windDesc === 'почти безветренно') {
      summary += 'Почти безветренно';
    } else if (windDesc === 'легкий ветер') {
      summary += `Ветер легкий, примерно ${windSpeed} км/ч`;
    } else if (windDesc === 'умеренный ветер') {
      summary += `Ветер умеренный, примерно ${windSpeed} км/ч`;
    } else if (windDesc === 'сильный ветер') {
      summary += `Ветер сильный, примерно ${windSpeed} км/ч`;
    } else if (windDesc === 'очень сильный ветер') {
      summary += `Ветер очень сильный, примерно ${windSpeed} км/ч`;
    } else {
      summary += `${windDesc.charAt(0).toUpperCase() + windDesc.slice(1)}, примерно ${windSpeed} км/ч`;
    }
    
    // Описание воды
    if (waterTemp !== null) {
      const waterDesc = getWaterTemperatureDescription(waterTemp, language);
      if (waterDesc.includes('очень теплая')) {
        summary += `. Море очень теплое, температура воды — ${Math.round(waterTemp)}°C`;
      } else if (waterDesc.includes('теплая')) {
        summary += `. Море теплое, температура воды — ${Math.round(waterTemp)}°C`;
      } else if (waterDesc.includes('комфортная')) {
        summary += `. Море комфортное, температура воды — ${Math.round(waterTemp)}°C`;
      } else if (waterDesc.includes('прохладная')) {
        summary += `. Море прохладное, температура воды — ${Math.round(waterTemp)}°C`;
      } else {
        summary += `. Температура воды — ${Math.round(waterTemp)}°C`;
      }
    }
    
    return summary;
  } else {
    let summary = `Currently in Phuket it's ${condition}`;
    
    // Add temperature description
    if (tempDesc === 'very hot' || tempDesc === 'hot') {
      summary += ` and ${tempDesc} — around ${airTemp}°C`;
    } else if (tempDesc === 'warm') {
      summary += ` and ${tempDesc} — around ${airTemp}°C`;
    } else if (tempDesc === 'comfortable') {
      summary += ` and ${tempDesc} — around ${airTemp}°C`;
    } else if (tempDesc === 'cool') {
      summary += ` and ${tempDesc} — around ${airTemp}°C`;
    } else {
      summary += ` — around ${airTemp}°C`;
    }
    
    summary += '. ';
    
    // Wind description
    if (windDesc === 'almost calm') {
      summary += 'Almost no wind';
    } else if (windDesc === 'light wind') {
      summary += `${windDesc.charAt(0).toUpperCase() + windDesc.slice(1)}, around ${windSpeed} km/h`;
    } else if (windDesc === 'moderate wind') {
      summary += `${windDesc.charAt(0).toUpperCase() + windDesc.slice(1)}, around ${windSpeed} km/h`;
    } else if (windDesc === 'strong wind') {
      summary += `${windDesc.charAt(0).toUpperCase() + windDesc.slice(1)}, around ${windSpeed} km/h`;
    } else {
      summary += `${windDesc.charAt(0).toUpperCase() + windDesc.slice(1)}, around ${windSpeed} km/h`;
    }
    
    // Water description
    if (waterTemp !== null) {
      const waterDesc = getWaterTemperatureDescription(waterTemp, language);
      if (waterDesc.includes('very warm')) {
        summary += `. Sea is very warm, water temperature — ${Math.round(waterTemp)}°C`;
      } else if (waterDesc.includes('warm')) {
        summary += `. Sea is warm, water temperature — ${Math.round(waterTemp)}°C`;
      } else if (waterDesc.includes('comfortable')) {
        summary += `. Sea is comfortable, water temperature — ${Math.round(waterTemp)}°C`;
      } else if (waterDesc.includes('cool')) {
        summary += `. Sea is cool, water temperature — ${Math.round(waterTemp)}°C`;
      } else {
        summary += `. Water temperature — ${Math.round(waterTemp)}°C`;
      }
    }
    
    return summary;
  }
};

const monthNames = {
  ru: ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
};

export default function WeatherPage({ seoTitle, seoDescription, locale: pageLocale }) {
  const router = useRouter();
  const language = router.locale || router.defaultLocale || 'ru';
  
  const [currentWeather, setCurrentWeather] = useState(null);
  const [monthlyData, setMonthlyData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchWeatherData();
  }, []);

  const fetchWeatherData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch current weather
      const currentResponse = await api.getWeatherData('current');
      if (currentResponse.success) {
        setCurrentWeather(currentResponse.data);
      }

      // Fetch monthly data
      const monthlyResponse = await api.getWeatherData('monthly');
      if (monthlyResponse.success) {
        setMonthlyData(monthlyResponse.data);
      }
    } catch (err) {
      console.error('Error fetching weather:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(language === 'ru' ? 'ru-RU' : 'en-US', { 
      weekday: 'short', 
      day: 'numeric', 
      month: 'short' 
    });
  };

  const siteUrl = 'https://yellow-rental.com';
  const currentPath = '/weather';
  const currentUrl = `${siteUrl}${currentPath}`;
  const locale = pageLocale === 'ru' ? 'ru_RU' : 'en_US';
  const pageTitle = seoTitle;
  const description = seoDescription;
  const ogImage = `${siteUrl}/og-image.jpg`;

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loadingContainer}>
          <Loader2 className={styles.loader} size={48} />
          <p>{language === 'ru' ? 'Загрузка данных о погоде...' : 'Loading weather data...'}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.container}>
        <div className={styles.errorContainer}>
          <p>{language === 'ru' ? 'Ошибка загрузки данных' : 'Error loading data'}</p>
          <button onClick={fetchWeatherData} className={styles.retryButton}>
            {language === 'ru' ? 'Попробовать снова' : 'Try again'}
          </button>
        </div>
      </div>
    );
  }

  const forecast = currentWeather?.forecast;
  const marine = currentWeather?.marine;
  const current = forecast?.current_weather;
  const daily = forecast?.daily;

  // Get current water temperature
  const currentWaterTemp = marine?.hourly?.sea_surface_temperature?.[0] || null;

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
        <meta name="description" content={description} />
        <meta name="robots" content="noindex, nofollow" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta httpEquiv="Content-Language" content={language === 'ru' ? 'ru' : 'en'} />

        <meta property="og:type" content="website" />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={currentUrl} />
        <meta property="og:site_name" content="Yellow Ride Rental co.,ltd" />
        <meta property="og:locale" content={locale} />
        <meta property="og:image" content={ogImage} />

        <link rel="canonical" href={pageLocale === 'ru' ? `${siteUrl}${currentPath}` : `${siteUrl}/en${currentPath}`} />
        <link rel="alternate" hrefLang="ru" href={`${siteUrl}${currentPath}`} />
        <link rel="alternate" hrefLang="en" href={`${siteUrl}/en${currentPath}`} />
        <link rel="alternate" hrefLang="x-default" href={`${siteUrl}${currentPath}`} />

        <meta name="theme-color" content="#14b8a6" />
      </Head>

      <div className={styles.container}>
        {/* Hero Section */}
        <section className={`${indexStyles.section} ${indexStyles.sectionWhite}`} style={{ paddingBottom: '1rem' }}>
          <div className={indexStyles.sectionContent}>
            <div className={indexStyles.sectionHeader}>
              <h1 className={indexStyles.sectionTitle}>
                {language === 'ru' ? 'Погода на Пхукете' : 'Weather in Phuket'}
              </h1>
              <p className={indexStyles.sectionSubtitle}>
                {language === 'ru'
                  ? 'Актуальная погода, прогноз на 7 дней и температура воды'
                  : 'Current weather, 7-day forecast and water temperature'}
              </p>
            </div>
          </div>
        </section>

        {/* Current Weather Card */}
        {current && (
              <section className={`${indexStyles.section} ${indexStyles.sectionWhite}`}>
                <div className={indexStyles.sectionContent} >
                  <div className={styles.currentWeatherCard} style={{backgroundColor: 'rgba(223, 14, 14, 0.6)'}}>
                    {/* Top Section - All Weather Info */}
                    <div className={styles.currentWeatherTop} >
                      <div className={styles.currentWeatherMain}>
                        <div className={`${styles.weatherIcon} ${styles[getWeatherIconColorClass(current.weathercode)]}`}>
                          {getWeatherIcon(current.weathercode)}
                        </div>
                        <div className={styles.currentTemp}>
                          <span className={styles.tempValue}>{Math.round(current.temperature)}°</span>
                          <span className={styles.tempUnit}>C</span>
                        </div>
                        <div className={styles.weatherInfo}>
                          <p className={styles.weatherDescription}>
                            {getWeatherDescription(current.weathercode, language)}
                          </p>
                          <p className={styles.weatherLocation}>
                            {language === 'ru' ? 'Пхукет, Таиланд' : 'Phuket, Thailand'}
                          </p>
                        </div>
                        <div className={styles.weatherDetailsInline}>
                          <div className={styles.detailItem}>
                            <Wind size={20} />
                            <div>
                              <span className={styles.detailLabel}>
                                {language === 'ru' ? 'Ветер' : 'Wind'}
                              </span>
                              <span className={styles.detailValue}>
                                {Math.round(current.windspeed)} {language === 'ru' ? 'км/ч' : 'km/h'}
                              </span>
                            </div>
                          </div>
                          {currentWaterTemp !== null && (
                            <div className={styles.detailItem}>
                              <Waves size={20} />
                              <div>
                                <span className={styles.detailLabel}>
                                  {language === 'ru' ? 'Вода' : 'Water'}
                                </span>
                                <span className={styles.detailValue}>
                                  {Math.round(currentWaterTemp)}°C
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Bottom Section - Description Only */}
                    <div className={styles.currentWeatherBottom} >
                      <p className={styles.weatherSummaryText}>
                        {generateWeatherSummary(current, currentWaterTemp, language)}
                      </p>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* 7-Day Forecast */}
            {daily && daily.time && (
              <section className={`${indexStyles.section} ${indexStyles.sectionGray}`}>
                <div className={indexStyles.sectionContent}>
                  <h2 className={styles.sectionTitle}>
                    {language === 'ru' ? 'Прогноз на 7 дней' : '7-Day Forecast'}
                  </h2>
                  <div className={styles.forecastGrid}>
                    {daily.time.slice(0, 7).map((date, index) => (
                      <div key={index} className={styles.forecastCard}>
                        <div className={styles.forecastDate}>
                          {formatDate(date)}
                        </div>
                        <div className={`${styles.forecastIcon} ${styles[getWeatherIconColorClass(daily.weathercode[index])]}`}>
                          {getWeatherIcon(daily.weathercode[index])}
                        </div>
                        <div className={styles.forecastDescription}>
                          {getWeatherDescription(daily.weathercode[index], language)}
                        </div>
                        <div className={styles.forecastTemp}>
                          <span className={styles.tempMax}>
                            {Math.round(daily.temperature_2m_max[index])}°
                          </span>
                          <span className={styles.tempMin}>
                            {Math.round(daily.temperature_2m_min[index])}°
                          </span>
                        </div>
                        {daily.precipitation_sum && daily.precipitation_sum[index] > 0 && (
                          <div className={styles.forecastPrecip}>
                            <Droplets size={14} />
                            <span>{daily.precipitation_sum[index].toFixed(1)}mm</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )}

        {/* Monthly Weather Data */}
        {monthlyData && (
          <section className={`${indexStyles.section} ${indexStyles.sectionWhite}`}>
            <div className={indexStyles.sectionContent}>
              <h2 className={styles.sectionTitle}>
                {language === 'ru' ? 'Погода по месяцам' : 'Weather by Month'}
              </h2>
              <MonthlyWeatherChart monthlyData={monthlyData} language={language} />
            </div>
          </section>
        )}
      </div>
    </>
  );
}

