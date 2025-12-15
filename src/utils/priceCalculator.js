// Утилита для расчета цены аренды скутера

/**
 * Рассчитывает цену аренды за выбранный период с учетом ценовых периодов
 * @param {string} startDate - Дата начала аренды (формат YYYY-MM-DD)
 * @param {string} endDate - Дата окончания аренды (формат YYYY-MM-DD)
 * @param {Array} allPeriods - Массив ценовых периодов
 * @returns {number} - Рассчитанная цена
 */
 export const countPrice = (startDate, endDate, allPeriods) => {
  if (!startDate || !endDate || !allPeriods || allPeriods.length === 0) return 0;
  // console.log('🧮 Рассчитываем цену для периода:', { startDate, endDate, allPeriods });

  const start = new Date(startDate);
  const end = new Date(endDate);
  const totalDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
  
  // Ограничение срока аренды 90 днями
  if (totalDays > 90) {
    return roundToFifty(countPriceForPeriod(startDate, addDays(startDate, 90), allPeriods));
  }

  return roundToFifty(countPriceForPeriod(startDate, endDate, allPeriods));
};

/**
 * Вспомогательная функция для добавления дней к дате
 * @param {string} dateString - Дата в формате YYYY-MM-DD
 * @param {number} days - Количество дней для добавления
 * @returns {string} - Новая дата в формате YYYY-MM-DD
 */
const addDays = (dateString, days) => {
  const date = new Date(dateString);
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
};

/**
 * Функция для поиска периода по дате
 * @param {string} dateString - Дата для поиска периода
 * @param {Array} periods - Массив периодов
 * @returns {Object|null} - Найденный период или null
 */
const findPeriodForDate = (dateString, periods) => {
  if (!dateString || !periods || periods.length === 0) return null;
  
  const date = new Date(dateString);
  const month = date.getMonth();
  const day = date.getDate();
  
  return periods.find(period => {
    if (!period.periodStart || !period.periodEnd) return false;
    
    const startDate = new Date(period.periodStart);
    const endDate = new Date(period.periodEnd);
    
    const startMonth = startDate.getMonth();
    const startDay = startDate.getDate();
    const endMonth = endDate.getMonth();
    const endDay = endDate.getDate();
    
    // Если период в пределах одного года
    if (startMonth <= endMonth) {
      return (month > startMonth || (month === startMonth && day >= startDay)) &&
             (month < endMonth || (month === endMonth && day <= endDay));
    } else {
      // Период пересекает границу года
      return (month > startMonth || (month === startMonth && day >= startDay)) ||
             (month < endMonth || (month === endMonth && day <= endDay));
    }
  }) || periods[0]; // Если период не найден, берем первый
};

/**
 * Основная функция расчета цены для периода
 * @param {string} startDate - Дата начала
 * @param {string} endDate - Дата окончания
 * @param {Array} allPeriods - Все периоды цен
 * @returns {number} - Общая цена
 */
const countPriceForPeriod = (startDate, endDate, allPeriods) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const totalDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
  
  // Если срок аренды до 30 дней
  if (totalDays <= 30) {
    const period = findPeriodForDate(startDate, allPeriods);
    return calculateForDays(totalDays, period);
  }
  
  let totalPrice = 0;
  let currentStart = new Date(start);
  let remainingDays = totalDays;
  
  // Разбиваем на 30-дневные периоды
  while (remainingDays > 0) {
    const periodDays = Math.min(30, remainingDays);
    const periodEnd = new Date(currentStart);
    periodEnd.setDate(periodEnd.getDate() + periodDays - 1);
    
    const period = findPeriodForDate(currentStart.toISOString().split('T')[0], allPeriods);
    
    if (periodDays === 30) {
      // Полные 30 дней
      totalPrice += calculateForDays(30, period);
    } else {
      // Неполный период (менее 30 дней)
      const priceFor30Days = calculateForDays(30, period);
      totalPrice += (priceFor30Days / 30) * periodDays;
    }
    
    // Переходим к следующему периоду
    currentStart.setDate(currentStart.getDate() + periodDays);
    remainingDays -= periodDays;
  }
  
  return totalPrice;
};

/**
 * Функция расчета по формуле для определенного количества дней
 * @param {number} days - Количество дней
 * @param {Object} period - Объект периода с ценами
 * @returns {number} - Рассчитанная цена
 */
const calculateForDays = (days, period) => {
  if (!period) return 0;
  
  const daysNum = parseInt(days) || 0;
  const priceDayNum = parseInt(period.priceday) || 0;
  const priceWeekNum = parseInt(period.priceweek) || 0;
  const priceTwoWeekNum = parseInt(period.pricetwoweek) || 0;
  const priceMonthNum = parseInt(period.pricemonth) || 0;

  if (daysNum === 1) return priceDayNum * 1.5;
  if (daysNum === 2) return priceDayNum * 2.5;
  if (daysNum === 3 || daysNum === 4) return priceDayNum * daysNum;
  if (daysNum > 4 && daysNum < 8) {
    return priceDayNum * 4 + ((priceWeekNum - priceDayNum * 4) / 3 * (daysNum - 4));
  }
  if (daysNum >= 8 && daysNum < 15) {
    return (priceTwoWeekNum - priceWeekNum) / 7 * (daysNum - 7) + priceWeekNum;
  }
  if (daysNum >= 15 && daysNum < 31) {
    return (priceMonthNum - priceTwoWeekNum) / 16 * (daysNum - 14) + priceTwoWeekNum;
  }
  return (priceMonthNum / 30 * daysNum);
};

/**
 * Рассчитывает цену аренды для скутера на основе данных о ценах (старая версия для обратной совместимости)
 * @param {Object} priceData - Данные о ценах из коллекции bikesprice
 * @param {number} days - Количество дней аренды
 * @returns {number|null} - Рассчитанная цена или null если нет данных о ценах
 */
export const calculateScooterPrice = (priceData, days) => {
  // console.log('🧮 Calculating scooter price:', {
  //   priceData,
  //   days,
  //   hasPriceData: !!priceData,
  //   hasAddReservation: !!(priceData?.addReservation)
  // });
  
  if (!priceData || !priceData.addReservation || !days) {
    // console.log('❌ Missing data for price calculation');
    return null;
  }
  
  const { addReservation } = priceData;
  
  const result = calculateForDays(
    days,
    {
      priceday: addReservation.priceday || 0,
      priceweek: addReservation.priceweek || 0,
      pricetwoweek: addReservation.pricetwoweek || 0,
      pricemonth: addReservation.pricemonth || 0
    }
  );
  
  // console.log('✅ Calculated price:', result);
  return roundToFifty(result);
};

/**
 * Округляет цену до 50 (если 25 то в меньшую сторону)
 * @param {number} price - Цена
 * @returns {number} - Округленная цена
 */
export const roundToFifty = (price) => {
  if (!price || price === 0) return 0;
  
  const remainder = price % 50;
  if (remainder === 0) return price;
  
  if (remainder <= 25) {
    return price - remainder; // Округляем в меньшую сторону
  } else {
    return price + (50 - remainder); // Округляем в большую сторону
  }
};

/**
 * Форматирует цену для отображения
 * @param {number} price - Цена
 * @param {string} currency - Валюта (по умолчанию 'THB')
 * @returns {string} - Отформатированная цена
 */
export const formatPrice = (price, currency = 'THB') => {
  if (!price || price === 0) return 'N/A';
  const roundedPrice = roundToFifty(price);
  return `${roundedPrice.toLocaleString()} ${currency}`;
};

/**
 * Простая функция расчета для обратной совместимости
 * @param {string|number} daysStr - Количество дней аренды
 * @param {string|number} priceDayStr - Цена в день
 * @param {string|number} priceWeekStr - Цена за неделю
 * @param {string|number} priceTwoWeekStr - Цена за две недели
 * @param {string|number} priceMonthStr - Цена за месяц
 * @returns {number} - Рассчитанная цена
 */
export const simpleCountPrice = (daysStr, priceDayStr, priceWeekStr, priceTwoWeekStr, priceMonthStr) => {
  const days = parseInt(daysStr);
  const priceDay = parseInt(priceDayStr);
  const priceWeek = parseInt(priceWeekStr);
  const priceTwoWeek = parseInt(priceTwoWeekStr);
  const priceMonth = parseInt(priceMonthStr);
  
  const result = calculateForDays(days, {
    priceday: priceDay,
    priceweek: priceWeek,
    pricetwoweek: priceTwoWeek,
    pricemonth: priceMonth
  });
  // console.log("РЕЗУЛЬТАТ КАЛЬКУЛИРОВАНИЯ",result)
  return roundToFifty(result);
};