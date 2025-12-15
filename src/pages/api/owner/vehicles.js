import { adminDb as db } from '../../../lib/firebase-admin';

export default async function handler(req, res) {
  // Проверяем, что Firebase Admin SDK инициализирован
  if (!db) {
    console.error('Firebase Admin SDK not initialized');
    return res.status(500).json({
      success: false,
      error: 'Database connection failed'
    });
  }
  if (req.method === 'PUT') {
    // Обновление транспорта
    try {
      const { id } = req.query;
      const {
        vehicleType,
        brand,
        model,
        year,
        color,
        plateNumber,
        mileage,
        bodyType,
        engineVolume,
        comment,
        bookUrl,
        vehicleImageUrls,
        pricingPeriods
      } = req.body;

      console.log('Updating vehicle:', id);

      if (!id) {
        return res.status(400).json({
          success: false,
          error: 'Vehicle ID is required'
        });
      }

      // Валидация обязательных полей
      if (!vehicleType || !brand || !model || !year || !color || !plateNumber || !mileage || !bodyType || !engineVolume || !bookUrl || !vehicleImageUrls) {
        return res.status(400).json({
          success: false,
          error: 'Missing required fields'
        });
      }

      // Обновляем документ в Firestore
      const vehicleData = {
        vehicleType,
        brand,
        model,
        year: parseInt(year),
        color,
        plateNumber,
        mileage: parseInt(mileage),
        bodyType,
        engineVolume: parseInt(engineVolume),
        comment: comment || '',
        bookUrl,
        vehicleImageUrls,
        pricingPeriods: pricingPeriods || [],
        updatedAt: new Date()
      };

      await db.collection('owner-cars').doc(id).update(vehicleData);

      console.log('Vehicle updated successfully:', id);

      return res.status(200).json({
        success: true,
        data: {
          id,
          ...vehicleData
        }
      });

    } catch (error) {
      console.error('Error updating vehicle:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to update vehicle',
        details: error.message
      });
    }
  }

  if (req.method === 'GET' && req.query.id) {
    // Получение транспорта по ID
    try {
      const { id } = req.query;
      console.log('Fetching vehicle:', id);

      if (!id) {
        return res.status(400).json({
          success: false,
          error: 'Vehicle ID is required'
        });
      }

      const vehicleDoc = await db.collection('owner-cars').doc(id).get();

      if (!vehicleDoc.exists) {
        return res.status(404).json({
          success: false,
          error: 'Vehicle not found'
        });
      }

      const vehicleData = {
        id: vehicleDoc.id,
        ...vehicleDoc.data()
      };

      console.log('Vehicle found:', vehicleData);

      return res.status(200).json({
        success: true,
        data: vehicleData
      });

    } catch (error) {
      console.error('Error fetching vehicle:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to fetch vehicle',
        details: error.message
      });
    }
  }

  if (req.method === 'POST') {
    // Создание нового транспорта
    try {
      const {
        uid,
        vehicleType,
        brand,
        model,
        year,
        color,
        plateNumber,
        mileage,
        bodyType,
        engineVolume,
        comment,
        bookUrl,
        vehicleImageUrls,
        pricingPeriods
      } = req.body;

      // Валидация обязательных полей
      if (!uid || !vehicleType || !brand || !model || !year || !color || !plateNumber || !mileage || !bodyType || !engineVolume || !bookUrl || !vehicleImageUrls) {
        return res.status(400).json({
          success: false,
          error: 'Missing required fields'
        });
      }

      // Создаем документ в Firestore
      const vehicleData = {
        uid,
        vehicleType,
        brand,
        model,
        year: parseInt(year),
        color,
        plateNumber,
        mileage: parseInt(mileage),
        bodyType,
        engineVolume: parseInt(engineVolume),
        comment: comment || '',
        bookUrl,
        vehicleImageUrls,
        pricingPeriods: pricingPeriods || [],
        allowed: false,
        createdAt: new Date(),
        status: 'available'
      };

      const docRef = await db.collection('owner-cars').add(vehicleData);

      return res.status(201).json({
        success: true,
        data: {
          id: docRef.id,
          ...vehicleData
        }
      });

    } catch (error) {
      console.error('Error creating vehicle:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to create vehicle'
      });
    }
  }

  if (req.method === 'GET') {
    // Получение транспорта пользователя
    try {
      const { uid } = req.query;

      console.log('Fetching vehicles for UID:', uid);

      if (!uid) {
        return res.status(400).json({
          success: false,
          error: 'UID is required'
        });
      }

      const vehiclesSnapshot = await db
        .collection('owner-cars')
        .where('uid', '==', uid)
        .get();

      const vehicles = [];
      vehiclesSnapshot.forEach((doc) => {
        vehicles.push({
          id: doc.id,
          ...doc.data()
        });
      });

      // Сортируем по дате создания (новые сверху)
      vehicles.sort((a, b) => {
        const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(a.createdAt);
        const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.createdAt);
        return dateB - dateA;
      });

      console.log('Found vehicles:', vehicles.length);

      return res.status(200).json({
        success: true,
        data: vehicles
      });

    } catch (error) {
      console.error('Error fetching vehicles:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to fetch vehicles',
        details: error.message
      });
    }
  } else if (req.method === 'DELETE') {
    // Удаление транспорта
    try {
      const { id } = req.query;

      if (!id) {
        return res.status(400).json({
          success: false,
          error: 'Vehicle ID is required'
        });
      }

      // Удаляем документ из Firestore
      await db.collection('owner-cars').doc(id).delete();

      console.log('✅ Vehicle deleted successfully:', id);

      return res.status(200).json({
        success: true,
        message: 'Vehicle deleted successfully'
      });

    } catch (error) {
      console.error('Error deleting vehicle:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to delete vehicle',
        details: error.message
      });
    }
  }

  return res.status(405).json({
    success: false,
    error: 'Method not allowed'
  });
}
