import { adminDb } from '../../../lib/firebase-admin';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const { startDate, endDate, startTime, endTime, deliveryLocation } = req.query;

    console.log('🔍 Search filters:', { startDate, endDate, startTime, endTime, deliveryLocation });

    // Получаем все документы из коллекции 'bikes' используя Admin SDK
    let bikesQuery = adminDb.collection('bikes');

    // Здесь можно добавить фильтры по дате, времени и месту доставки
    // Пока что получаем все скутеры, но в будущем можно добавить логику фильтрации
    
    const bikesSnapshot = await bikesQuery.get();
    
    const bikes = [];
    bikesSnapshot.forEach((doc) => {
      const bikeData = doc.data();
      
      // Простая фильтрация (можно расширить)
      let isAvailable = true;
      
      // Проверяем доступность по месту доставки
      if (deliveryLocation && deliveryLocation !== 'self-pickup') {
        // Здесь можно добавить логику проверки доступности в конкретном месте
        // isAvailable = bikeData.availableLocations?.includes(deliveryLocation);
      }
      
      if (isAvailable) {
        bikes.push({
          id: doc.id,
          ...bikeData
        });
      }
    });

    console.log('✅ Search results:', bikes.length, 'available bikes');
    
    return res.status(200).json({
      success: true,
      data: bikes,
      count: bikes.length,
      filters: {
        startDate,
        endDate,
        startTime,
        endTime,
        deliveryLocation
      },
      timestamp: new Date().toISOString(),
      source: 'Firebase Admin SDK'
    });

  } catch (error) {
    console.error('❌ Error searching bikes:', error);
    return res.status(500).json({
      success: false,
      message: 'Error searching bikes',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
}
