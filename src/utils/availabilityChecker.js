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
    // console.log('🔍 Checking availability for scooter:', scooterId);
    // console.log('📅 Date range:', { startDate, endDate, startTime, endTime });

    // Получаем все бронирования и новые бронирования
    const [bookingsResponse, bookingNewResponse] = await Promise.all([
      api.getBookings(),
      api.getBookingNew()
    ]);
    
    if (!bookingsResponse.success) {
      console.error('❌ Failed to fetch bookings:', bookingsResponse.message);
      return { isAvailable: false, reason: 'Failed to fetch bookings data' };
    }

    if (!bookingNewResponse.success) {
      console.error('❌ Failed to fetch bookingNew:', bookingNewResponse.message);
      return { isAvailable: false, reason: 'Failed to fetch bookingNew data' };
    }

    const bookings = bookingsResponse.data;
    const bookingNewData = bookingNewResponse.data;
    console.log('📋 Total bookings found:', bookings.length);
    console.log('📋 Total bookingNew found:', bookingNewData.length);

    // Фильтруем бронирования для данного скутера
    const scooterBookings = bookings.filter(booking => {
      // Проверяем, что это бронирование скутера (не PlayStation)
      return booking.addBooking.id === scooterId
    });

    // Фильтруем новые бронирования для данного скутера
    const scooterBookingNew = bookingNewData.filter(booking => {
      return booking.scooterId === scooterId;
    });

    console.log('🛵 Bookings for this scooter:', scooterBookings.length);
    console.log('🛵 BookingNew for this scooter:', scooterBookingNew.length);

    // Проверяем конфликты с bookingNew (приоритетная проверка)
    const hasBookingNewConflict = scooterBookingNew.some(booking => {

      
      const bookingStart = new Date(booking.startDate);
      const bookingEnd = new Date(booking.endDate);
      const requestedStart = new Date(startDate);
      const requestedEnd = new Date(endDate);
      
      if (!booking.startDate || !booking.endDate) {
        console.log("НЕТ ДАТЫ БРОНИ С САЙТА")
        return false;
      }
      
      console.log('🔍 BookingNew start БРОНИ С САЙТА:', bookingStart);
      console.log('🔍 BookingNew end БРОНИ С САЙТА:', bookingEnd);
      console.log('🔍 Requested start:', requestedStart);
      console.log('🔍 Requested end:', requestedEnd);
      
      // Проверяем пересечение дат
      const hasDateConflict = (
        (requestedStart >= bookingStart && requestedStart <= bookingEnd) ||
        (requestedEnd >= bookingStart && requestedEnd <= bookingEnd) ||
        (requestedStart <= bookingStart && requestedEnd >= bookingEnd)
      );
      
      if (hasDateConflict) {
        console.log('⚠️ BookingNew conflict found:', {
          bookingId: booking.id,
          bookingStart: booking.startDate,
          bookingEnd: booking.endDate,
          requestedStart: startDate,
          requestedEnd: endDate
        });
        return true;
      }
      
      return false;
    });

    // Проверяем конфликты по датам в старых бронированиях
    const hasConflict = scooterBookings.some(booking => {
      const bookingStart = new Date(booking.addBooking.dateStart);
      const bookingEnd = new Date(booking.addBooking.dateEnd);
      const bookingFinishContract = new Date(booking.addBooking.dateFinishContract);
      const requestedStart = new Date(startDate);
      const requestedEnd = new Date(endDate);

    //   console.log('🔍 Booking start:', bookingStart);
    //   console.log('🔍 Booking end:', bookingEnd);
    //   console.log('🔍 Requested start:', requestedStart);
    //   console.log('🔍 Requested end:', requestedEnd);

      // Проверяем пересечение дат с dateEnd
      const hasDateConflict = (
        (requestedStart >= bookingStart && requestedStart <= bookingEnd) ||
        (requestedEnd >= bookingStart && requestedEnd <= bookingEnd) ||
        (requestedStart <= bookingStart && requestedEnd >= bookingEnd)
      );

      // Проверяем пересечение дат с dateFinishContract (если существует)
      let hasFinishContractConflict = false;
      if (booking.addBooking.dateFinishContract && !isNaN(bookingFinishContract.getTime())) {
        hasFinishContractConflict = (
          (requestedStart >= bookingStart && requestedStart <= bookingFinishContract) ||
          (requestedEnd >= bookingStart && requestedEnd <= bookingFinishContract) ||
          (requestedStart <= bookingStart && requestedEnd >= bookingFinishContract)
        );
        
        if (hasFinishContractConflict) {
          console.log('⚠️ DateFinishContract conflict found:', {
            bookingId: booking.id,
            bookingStart: booking.addBooking.dateStart,
            bookingEnd: booking.addBooking.dateEnd,
            bookingFinishContract: booking.addBooking.dateFinishContract,
            requestedStart: startDate,
            requestedEnd: endDate
          });
        }
      }

      if (hasDateConflict) {
        console.log('⚠️ Date conflict found:', {
          bookingId: booking.id,
          bookingStart: booking.addBooking.dateStart,
          bookingEnd: booking.addBooking.dateEnd,
          requestedStart: startDate,
          requestedEnd: endDate
        });

        return true; // Есть конфликт по датам
      }

      if (hasFinishContractConflict) {
        return true; // Есть конфликт по dateFinishContract
      }

      return false;
    });

    const isAvailable = !hasBookingNewConflict && !hasConflict;
    
    let reason = undefined;
    if (hasBookingNewConflict) {
      reason = 'Scooter is already booked (new booking system)';
    } else if (hasConflict) {
      reason = 'Scooter is already booked (legacy booking system)';
    }
    
    console.log(isAvailable ? '✅ Scooter is available' : '❌ Scooter is not available');
    if (!isAvailable) {
      console.log('📋 Reason:', reason);
    }
    
    return { 
      isAvailable, 
      reason 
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
