import { adminDb } from '../../lib/firebase-admin';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    // console.log('🔍 Fetching bikes prices from Firebase using Admin SDK...');
    
    // Получаем все документы из коллекции 'bikesprice' используя Admin SDK
    const bikesPriceSnapshot = await adminDb.collection('pricenew').get();
    
    const bikesPrices = [];
    bikesPriceSnapshot.forEach((doc) => {
      bikesPrices.push({
        id: doc.id,
        ...doc.data()
      });
    });

    // console.log('✅ Retrieved bikes prices from Firebase:', bikesPrices.length, 'items');
    // console.log('📊 Sample bike price data:', bikesPrices.length > 0 ? bikesPrices[0] : 'No prices found');
    
    return res.status(200).json({
      success: true,
      data: bikesPrices,
      count: bikesPrices.length,
      timestamp: new Date().toISOString(),
      source: 'Firebase Admin SDK'
    });

  } catch (error) {
    console.error('❌ Error fetching bikes prices from Firebase:', error);
    return res.status(500).json({
      success: false,
      message: 'Error fetching bikes prices from Firebase',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
}

