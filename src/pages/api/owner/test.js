import { adminDb as db } from '../../../lib/firebase-admin';

export default async function handler(req, res) {
  try {
    // Проверяем подключение к Firebase
    if (!db) {
      return res.status(500).json({
        success: false,
        error: 'Firebase Admin SDK not initialized'
      });
    }

    // Простой тест подключения
    const testCollection = db.collection('test');
    const testDoc = await testCollection.add({
      timestamp: new Date(),
      message: 'API test successful'
    });

    return res.status(200).json({
      success: true,
      message: 'API is working',
      testDocId: testDoc.id
    });

  } catch (error) {
    console.error('API Test Error:', error);
    return res.status(500).json({
      success: false,
      error: 'API test failed',
      details: error.message
    });
  }
}


