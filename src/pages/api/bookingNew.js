import { adminDb } from '../../lib/firebase-admin';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    return handleGetBookingNew(req, res);
  }

  return res.status(405).json({ success: false, message: 'Method not allowed' });
}

async function handleGetBookingNew(req, res) {
  try {
    const snapshot = await adminDb.collection('bookingNew').get();
    const bookings = [];
    
    snapshot.forEach(doc => {
      bookings.push({
        id: doc.id,
        ...doc.data()
      });
    });

    // console.log('✅ Retrieved bookingNew documents:', bookings.length);
    // console.log('📋 All bookingNew documents:', bookings);

    return res.status(200).json({
      success: true,
      data: bookings,
      message: 'BookingNew documents retrieved successfully'
    });

  } catch (error) {
    console.error('❌ Error fetching bookingNew documents:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
}
