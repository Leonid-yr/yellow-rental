import { adminDb } from '../../lib/firebase-admin';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    // console.log('🚗 Fetching cars from Firebase using Admin SDK...');
    
    // Получаем все документы из коллекции 'bikes' используя Admin SDK
    const bikesSnapshot = await adminDb.collection('bikes').get();
    
    const cars = [];
    const carModels = ['Almera', 'Mirage', 'Celerio', 'Fortuner'];
    
    bikesSnapshot.forEach((doc) => {
      const data = doc.data();
      
      // Фильтруем только автомобили (Almera, Mirage, Celerio)
      if (data.addBike && data.addBike.model && carModels.includes(data.addBike.model)) {
        cars.push({
          id: doc.id,
          ...data
        });
      }
    });

    // console.log('✅ Retrieved cars from Firebase:', cars.length, 'items');
    // console.log('📊 Sample car data:', cars.length > 0 ? cars[0] : 'No cars found');
    
    return res.status(200).json({
      success: true,
      data: cars,
      count: cars.length,
      timestamp: new Date().toISOString(),
      source: 'Firebase Admin SDK'
    });

  } catch (error) {
    console.error('❌ Error fetching cars from Firebase:', error);
    return res.status(500).json({
      success: false,
      message: 'Error fetching cars from Firebase',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
}
