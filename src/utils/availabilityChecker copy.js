// Утилита для проверки доступности скутера
import { api } from './api';

/**
 * Проверяет доступность конкретного скутера на указанные даты
 * @param {string} scooterId - ID скутера для проверки
 * @param {string} startDate - Дата начала аренды (YYYY-MM-DD)
 * @param {string} endDate - Дата окончания аренды (YYYY-MM-DD)
 * @param {string} startTime - Время начала аренды (HH:MM)
 * @param {string} endTime - Время окончания аренды (HH:MM)
 * @returns {Promise<{isAvailable: boolean, reason?: string}>}
 */
export async function checkScooterAvailability(scooterId, startDate, endDate, startTime, endTime) {
  try {
    console.log('🔍 Checking availability for scooter:', scooterId);
    console.log('📅 Date range:', { startDate, endDate, startTime, endTime });

    // Получаем все бронирования
    const bookingsResponse = await api.getBookings();
    
    if (!bookingsResponse.success) {
      console.error('❌ Failed to fetch bookings:', bookingsResponse.message);
      return { isAvailable: false, reason: 'Failed to fetch bookings data' };
    }

    const bookings = bookingsResponse.data;
    console.log('📋 Total bookings found:', bookings.length);

    // Фильтруем бронирования для данного скутера
    const scooterBookings = bookings.filter(booking => {
      // Проверяем, что это бронирование скутера (не PlayStation)
      return booking.addBooking.id === scooterId
    });

    console.log('🛵 Bookings for this scooter:', scooterBookings.length);

    // Проверяем конфликты по датам
    const hasConflict = scooterBookings.some(booking => {
      const bookingStart = new Date(booking.addBooking.dateStart);
      const bookingEnd = new Date(booking.addBooking.dateEnd);
      const requestedStart = new Date(startDate);
      const requestedEnd = new Date(endDate);
      console.log('🔍 Booking start:', bookingStart);
      console.log('🔍 Booking end:', bookingEnd);
      console.log('🔍 Requested start:', requestedStart);
      console.log('🔍 Requested end:', requestedEnd);

      // Проверяем пересечение дат
      const hasDateConflict = (
        (requestedStart >= bookingStart && requestedStart <= bookingEnd) ||
        (requestedEnd >= bookingStart && requestedEnd <= bookingEnd) ||
        (requestedStart <= bookingStart && requestedEnd >= bookingEnd)
      );

      if (hasDateConflict) {
        console.log('⚠️ Date conflict found:', {
          bookingId: booking.id,
          bookingStart: booking.startDate,
          bookingEnd: booking.endDate,
          requestedStart: startDate,
          requestedEnd: endDate
        });

        // Если есть конфликт по датам, проверяем время

          return true; // Есть конфликт по датам
        }
      return false;
    });

    const isAvailable = !hasConflict;
    
    console.log(isAvailable ? '✅ Scooter is available' : '❌ Scooter is not available');
    
    return { 
      isAvailable, 
      reason: hasConflict ? 'Scooter is already booked for this period' : undefined 
    };

  } catch (error) {
    console.error('❌ Error checking availability:', error);
    return { isAvailable: false, reason: 'Error checking availability: ' + error.message };
  }
}

/**
 * Проверяет доступность скутера с использованием параметров из формы
 * @param {string} scooterId - ID скутера
 * @param {Object} formData - Данные формы с датами и временем
 * @returns {Promise<{isAvailable: boolean, reason?: string}>}
 */
export async function checkScooterAvailabilityFromForm(scooterId, formData) {
  const { startDate, endDate, startTime, endTime } = formData;
  
  if (!startDate || !endDate) {
    return { isAvailable: false, reason: 'Start date and end date are required' };
  }

  return await checkScooterAvailability(scooterId, startDate, endDate, startTime, endTime);
}
