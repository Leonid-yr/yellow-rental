import { adminDb } from '../../../lib/firebase-admin';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  try {
    const { utmAgent } = req.query;

    if (!utmAgent) {
      return res.status(400).json({ success: false, error: 'utmAgent is required' });
    }

    // Получаем все бронирования из коллекции bookingNew где utmAgent совпадает
    const bookingsSnapshot = await adminDb
      .collection('bookingNew')
      .where('utmAgent', '==', utmAgent)
      .get();

    if (bookingsSnapshot.empty) {
      return res.status(200).json({
        success: true,
        data: [],
        count: 0
      });
    }

    // Собираем данные бронирований (только нужные поля)
    const bookings = [];
    bookingsSnapshot.forEach(doc => {
      const data = doc.data();
      bookings.push({
        id: doc.id,
        createdAt: data.createdAt,
        startDate: data.startDate,
        endDate: data.endDate,
        rentalAmount: data.rentalAmount,
        confirmed: data.confirmed || false,
        paid: data.paid || false
      });
    });

    return res.status(200).json({
      success: true,
      data: bookings,
      count: bookings.length
    });
  } catch (error) {
    console.error('Error fetching agent bookings:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
}

