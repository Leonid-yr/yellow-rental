import { adminDb } from '../../lib/firebase-admin';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const { id } = req.query;

    // Проверяем, передан ли ID
    if (!id) {
      // console.log('❌ No ID provided in request');
      return res.status(400).json({
        success: false,
        message: 'ID parameter is required',
        timestamp: new Date().toISOString()
      });
    }

    // console.log('🔍 Fetching bike from Firebase with ID:', id);
    
    // Получаем конкретный документ по ID
    const bikeDoc = await adminDb.collection('bikes').doc(id).get();
    
    // Проверяем, существует ли документ
    if (!bikeDoc.exists) {
      // console.log('❌ Bike not found with ID:', id);
      return res.status(404).json({
        success: false,
        message: 'Bike not found',
        id: id,
        timestamp: new Date().toISOString()
      });
    }

    const bikeData = {
      id: bikeDoc.id,
      ...bikeDoc.data()
    };

    // console.log('✅ Retrieved bike from Firebase:', bikeData);
    
    return res.status(200).json({
      success: true,
      data: bikeData,
      timestamp: new Date().toISOString(),
      source: 'Firebase Admin SDK'
    });

  } catch (error) {
    console.error('❌ Error fetching bike from Firebase:', error);
    return res.status(500).json({
      success: false,
      message: 'Error fetching bike from Firebase',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
}