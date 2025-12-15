import { adminDb } from '../../lib/firebase-admin';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    // console.log('🔍 Fetching bikes from Firebase using Admin SDK...');
    
    // Получаем все документы из коллекции 'bikesprice' используя Admin SDK
    const bikesSnapshot = await adminDb.collection('bikes').get();
    
    const bikes = [];
    bikesSnapshot.forEach((doc) => {
      bikes.push({
        id: doc.id,
        ...doc.data()
      });
    });

    // console.log('✅ Retrieved bikes from Firebase:', bikes.length, 'items');
    // console.log('📊 Sample bike data:', bikes.length > 0 ? bikes[0] : 'No bikes found');
    
    return res.status(200).json({
      success: true,
      data: bikes,
      count: bikes.length,
      timestamp: new Date().toISOString(),
      source: 'Firebase Admin SDK'
    });

  } catch (error) {
    console.error('❌ Error fetching bikes from Firebase:', error);
    return res.status(500).json({
      success: false,
      message: 'Error fetching bikes from Firebase',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
}
