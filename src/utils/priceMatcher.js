// Утилита для сопоставления цен скутеров из коллекции bikesprice

/**
 * Извлекает год из названия скутера
 * @param {string} name - Название скутера
 * @returns {number|null} - Год или null если не найден
 */
function extractYearFromName(name) {
  if (!name) return null;
  
  // Ищем год в формате (2023-2024) или (2023)
  const yearMatch = name.match(/\((\d{4})(?:-(\d{4}))?\)/);
  if (yearMatch) {
    return parseInt(yearMatch[1]); // Возвращаем первый год
  }
  
  // Ищем просто год без скобок
  const simpleYearMatch = name.match(/\b(20\d{2})\b/);
  if (simpleYearMatch) {
    return parseInt(simpleYearMatch[1]);
  }
  
  return null;
}

/**
 * Проверяет, находится ли год в указанном диапазоне
 * @param {number} bikeYear - Год скутера
 * @param {string} priceName - Название из коллекции цен
 * @returns {boolean}
 */
function isYearInRange(bikeYear, priceName) {
  if (!bikeYear || !priceName) return false;
  
  // console.log(`    🔍 Checking year ${bikeYear} against "${priceName}"`);
  
  // Извлекаем диапазон лет из названия цены (например, "Honda PCX 160 ABS (2023-2025)")
  const yearRangeMatch = priceName.match(/\((\d{4})-(\d{4})\)/);
  if (yearRangeMatch) {
    const startYear = parseInt(yearRangeMatch[1]);
    const endYear = parseInt(yearRangeMatch[2]);
    const isInRange = bikeYear >= startYear && bikeYear <= endYear;
    // console.log(`    📊 Range: ${startYear}-${endYear}, Bike year: ${bikeYear}, In range: ${isInRange}`);
    return isInRange;
  }
  
  // Проверяем точное совпадение года (например, "Honda PCX 160 ABS (2023)")
  const exactYearMatch = priceName.match(/\((\d{4})\)/);
  if (exactYearMatch) {
    const year = parseInt(exactYearMatch[1]);
    const isExactMatch = bikeYear === year;
    // console.log(`    📊 Exact year: ${year}, Bike year: ${bikeYear}, Match: ${isExactMatch}`);
    return isExactMatch;
  }
  
  // console.log(`    ❌ No year pattern found in "${priceName}"`);
  return false;
}

/**
 * Нормализует название скутера для сравнения (без года)
 * @param {string} name - Название скутера
 * @returns {string} - Нормализованное название без года
 */
function normalizeNameWithoutYear(name) {
  if (!name) return '';
  
  return name
    .toLowerCase()
    .replace(/\s+/g, ' ') // Убираем лишние пробелы
    .replace(/\([^)]*\)/g, '') // Убираем все в скобках (включая год)
    .replace(/[^\w\s]/g, '') // Убираем оставшиеся специальные символы
    .trim();
}

/**
 * Сопоставляет скутер с ценой из коллекции bikesprice
 * @param {Object} scooter - Данные скутера
 * @param {Array} prices - Массив цен из коллекции bikesprice
 * @returns {Object|null} - Найденная цена или null
 */
export function matchScooterWithPrice(scooter, prices) {
  if (!scooter || !prices || prices.length === 0) return null;
  
  const bikeData = scooter.addBike || {};
  const scooterBrand = bikeData.brand || '';
  const scooterModel = bikeData.model || '';
  const scooterYear = bikeData.year ? parseInt(bikeData.year) : null;
  
  // Формируем название скутера из brand + model
  const scooterName = `${scooterBrand} ${scooterModel}`.trim();
  
  // console.log(`🔍 Matching scooter: "${scooterName}" (year: ${scooterYear})`);
  // console.log(`📊 Available prices count: ${prices.length}`);
  
  // Ищем точное совпадение названия
  for (const price of prices) {
    const priceModel = price.commonData?.model || '';
    
    if (!priceModel) continue;
    
    // Нормализуем названия без года для сравнения
    const scooterNameWithoutYear = normalizeNameWithoutYear(scooterName);
    const priceModelWithoutYear = normalizeNameWithoutYear(priceModel);
    // console.log(`  📋 Comparing with price model: "${priceModel}"`);
    // console.log(`  🔤 Normalized scooter: "${scooterNameWithoutYear}"`);
    // console.log(`  🔤 Normalized price: "${priceModelWithoutYear}"`);
    
    // Проверяем точное совпадение названий (без года)
    if (scooterNameWithoutYear === priceModelWithoutYear) {
      // console.log(`  ✅ Name match found! Checking year...`);
      
      // Если есть год, проверяем диапазон
      if (scooterYear) {
        const isYearMatch = isYearInRange(scooterYear, priceModel);
        // console.log(`  📅 Scooter year: ${scooterYear}, Price range: "${priceModel}", Match: ${isYearMatch}`);
        
        if (!isYearMatch) {
          // console.log(`  ❌ Year ${scooterYear} not in range for "${priceModel}"`);
          continue;
        }
      }
      
      // console.log(`  ✅ Found matching price for "${scooterName}"`, price);
      return price;
    }
  }
  
  // console.log(`  ❌ No matching price found for "${scooterName}"`);
  return null;
}

/**
 * Добавляет цены ко всем скутерам
 * @param {Array} scooters - Массив скутеров
 * @param {Array} prices - Массив цен
 * @returns {Array} - Скутеры с добавленными ценами
 */
export function addPricesToScooters(scooters, prices) {
  if (!scooters || !prices) return scooters;
  
  // console.log('💰 Adding prices to scooters:', {
  //   scootersCount: scooters.length,
  //   pricesCount: prices.length
  // });
  
  return scooters.map(scooter => {
    const matchedPrice = matchScooterWithPrice(scooter, prices);
    // console.log('🛵 Scooter', scooter, prices)
    return {
      ...scooter,
      priceData: matchedPrice
    };
  });
}
