import { adminDb } from '../../lib/firebase-admin';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    return handleGetBookings(req, res);
  }
  
  if (req.method === 'POST') {
    return handleCreateBooking(req, res);
  }

  return res.status(405).json({ success: false, message: 'Method not allowed' });
}

async function handleGetBookings(req, res) {
  try {
    const snapshot = await adminDb.collection('booking').get();
    const bookings = [];
    
    snapshot.forEach(doc => {
      bookings.push({
        id: doc.id,
        ...doc.data()
      });
    });

    // console.log('✅ Retrieved bookings:', bookings.length);

    return res.status(200).json({
      success: true,
      data: bookings,
      message: 'Bookings retrieved successfully'
    });

  } catch (error) {
    console.error('❌ Error fetching bookings:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
}

async function handleCreateBooking(req, res) {
  try {
    const {
      scooterId,
      startDate,
      endDate,
      startTime,
      endTime,
      deliveryLocation,
      rentalAmount,
      deliveryAmount,
      deposit,
      helmets,
      comment,
      customerName,
      telegramPhone,
      whatsappPhone,
      deliveryAddress,
      utmAgent
    } = req.body;

    // Валидация обязательных полей
    if (!scooterId || !startDate || !endDate || !startTime || !endTime) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: scooterId, startDate, endDate, startTime, endTime'
      });
    }

    // Проверяем, что указан хотя бы один контакт
    if (!telegramPhone && !whatsappPhone) {
      return res.status(400).json({
        success: false,
        message: 'At least one contact method (Telegram or WhatsApp) is required'
      });
    }

    // Проверяем адрес доставки, если не самовывоз
    if (deliveryLocation !== 'self-pickup' && !deliveryAddress) {
      return res.status(400).json({
        success: false,
        message: 'Delivery address is required when not self-pickup'
      });
    }

    // Создаем документ бронирования
    const bookingData = {
      scooterId,
      startDate,
      endDate,
      startTime,
      endTime,
      deliveryLocation,
      rentalAmount: rentalAmount || 0,
      deliveryAmount: deliveryAmount || 0,
      deposit: deposit || '3000/100$',
      helmets: parseInt(helmets) || 0,
      comment: comment || '',
      customerName,
      telegramPhone: telegramPhone || '',
      whatsappPhone: whatsappPhone || '',
      deliveryAddress: deliveryAddress || '',
      createdAt: new Date().toISOString(),
      createBy: 'site',
      utmAgent,
      status: 'pending' // pending, confirmed, cancelled
    };

    // Сохраняем в Firebase
    const docRef = await adminDb.collection('bookingNew').add(bookingData);

    // console.log('✅ Booking created successfully:', {
    //   bookingId: docRef.id,
    //   scooterId,
    //   startDate,
    //   endDate
    // });

    return res.status(200).json({
      success: true,
      data: {
        bookingId: docRef.id,
        ...bookingData
      },
      message: 'Booking created successfully'
    });

  } catch (error) {
    console.error('❌ Error creating booking:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
}