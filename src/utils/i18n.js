/**
 * Утилиты для работы с интернационализацией
 */

/**
 * Генерирует hreflang ссылки для текущей страницы
 * @param {string} pathname - текущий путь страницы
 * @param {string} baseUrl - базовый URL сайта
 * @returns {Array} массив объектов с hreflang данными
 */
export function generateHreflangLinks(pathname, baseUrl = 'https://yellow-rental.com') {
  const locales = ['en', 'ru'];
  
  return locales.map(locale => ({
    rel: 'alternate',
    hreflang: locale,
    href: `${baseUrl}/${locale}${pathname}`
  }));
}

/**
 * Получает локализованный путь
 * @param {string} path - путь без локали
 * @param {string} locale - код локали
 * @returns {string} локализованный путь
 */
export function getLocalizedPath(path, locale) {
  // Убираем начальный слэш если есть
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `/${locale}${cleanPath}`;
}

/**
 * Извлекает путь без локали
 * @param {string} path - полный путь с локалью
 * @returns {string} путь без локали
 */
export function removeLocaleFromPath(path) {
  const locales = ['en', 'ru'];
  for (const locale of locales) {
    if (path.startsWith(`/${locale}`)) {
      return path.slice(locale.length + 1) || '/';
    }
  }
  return path;
}

