// Утилита для кэширования данных скутеров и цен

const CACHE_KEYS = {
  SCOOTERS: 'scooters_data',
  PRICES: 'prices_data',
  CACHE_TIMESTAMP: 'cache_timestamp'
};

const CACHE_DURATION = 5 * 60 * 1000; // 5 минут в миллисекундах

/**
 * Проверяет, действителен ли кэш
 * @returns {boolean}
 */
export const isCacheValid = () => {
  if (typeof window === 'undefined') return false;
  
  const timestamp = localStorage.getItem(CACHE_KEYS.CACHE_TIMESTAMP);
  if (!timestamp) return false;
  
  const cacheTime = parseInt(timestamp);
  const now = Date.now();
  
  return (now - cacheTime) < CACHE_DURATION;
};

/**
 * Сохраняет данные скутеров в localStorage
 * @param {Array} scooters - Массив скутеров
 */
export const cacheScooters = (scooters) => {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.setItem(CACHE_KEYS.SCOOTERS, JSON.stringify(scooters));
    localStorage.setItem(CACHE_KEYS.CACHE_TIMESTAMP, Date.now().toString());
  } catch (error) {
    console.warn('Failed to cache scooters:', error);
  }
};

/**
 * Сохраняет данные цен в localStorage
 * @param {Array} prices - Массив цен
 */
export const cachePrices = (prices) => {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.setItem(CACHE_KEYS.PRICES, JSON.stringify(prices));
  } catch (error) {
    console.warn('Failed to cache prices:', error);
  }
};

/**
 * Получает кэшированные данные скутеров
 * @returns {Array|null}
 */
export const getCachedScooters = () => {
  if (typeof window === 'undefined') return null;
  
  try {
    const cached = localStorage.getItem(CACHE_KEYS.SCOOTERS);
    return cached ? JSON.parse(cached) : null;
  } catch (error) {
    console.warn('Failed to get cached scooters:', error);
    return null;
  }
};

/**
 * Получает кэшированные данные цен
 * @returns {Array|null}
 */
export const getCachedPrices = () => {
  if (typeof window === 'undefined') return null;
  
  try {
    const cached = localStorage.getItem(CACHE_KEYS.PRICES);
    return cached ? JSON.parse(cached) : null;
  } catch (error) {
    console.warn('Failed to get cached prices:', error);
    return null;
  }
};

/**
 * Очищает весь кэш
 */
export const clearCache = () => {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.removeItem(CACHE_KEYS.SCOOTERS);
    localStorage.removeItem(CACHE_KEYS.PRICES);
    localStorage.removeItem(CACHE_KEYS.CACHE_TIMESTAMP);
  } catch (error) {
    console.warn('Failed to clear cache:', error);
  }
};

/**
 * Получает данные скутера по ID из кэша
 * @param {string} scooterId - ID скутера
 * @returns {Object|null}
 */
export const getCachedScooterById = (scooterId) => {
  const cachedScooters = getCachedScooters();
  if (!cachedScooters) return null;
  
  return cachedScooters.find(scooter => scooter.id === scooterId) || null;
};

/**
 * Получает все кэшированные данные (скутеры и цены)
 * @returns {Object|null}
 */
export const getAllCachedData = () => {
  const scooters = getCachedScooters();
  const prices = getCachedPrices();
  
  if (!scooters || !prices) return null;
  
  return { scooters, prices };
};
