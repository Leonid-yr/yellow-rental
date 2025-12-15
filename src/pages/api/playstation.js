import { adminDb } from '../../lib/firebase-admin';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    // console.log('🎮 Fetching PlayStation 5 data from Firebase collection "pricenew"...');
    
    // Получаем все документы из коллекции 'pricenew'
    const priceSnapshot = await adminDb.collection('pricenew').get();
    
    const playstationData = [];
    
    priceSnapshot.forEach((doc) => {
      const data = doc.data();
      
      // Ищем документ где commonData.model = "Sony PS5"
      if (data.commonData && data.commonData.model === 'Sony PS5') {
        playstationData.push({
          id: doc.id,
          ...data
        });
      }
    });

    // console.log('✅ Retrieved PlayStation 5 data from Firebase:', playstationData.length, 'items');
    // console.log('📊 PlayStation 5 data:', playstationData.length > 0 ? playstationData[0] : 'No PlayStation 5 found');
    
    return res.status(200).json({
      success: true,
      data: playstationData,
      count: playstationData.length,
      timestamp: new Date().toISOString(),
      source: 'Firebase Admin SDK - pricenew collection'
    });

  } catch (error) {
    console.error('❌ Error fetching PlayStation 5 data from Firebase:', error);
    return res.status(500).json({
      success: false,
      message: 'Error fetching PlayStation 5 data from Firebase',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
}


