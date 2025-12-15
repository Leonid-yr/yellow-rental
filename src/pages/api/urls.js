import { adminDb } from '../../lib/firebase-admin';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  const { id } = req.query;

  if (!id || Array.isArray(id)) {
    return res.status(400).json({
      success: false,
      message: 'A valid short URL id must be provided',
      timestamp: new Date().toISOString(),
    });
  }

  try {
    const doc = await adminDb.collection('urls').doc(id).get();

    if (!doc.exists) {
      return res.status(404).json({
        success: false,
        message: 'Short URL not found',
        id,
        timestamp: new Date().toISOString(),
      });
    }

    const data = doc.data();

    if (!data?.originalUrl) {
      return res.status(404).json({
        success: false,
        message: 'Original URL is missing for this short link',
        id,
        timestamp: new Date().toISOString(),
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        id: doc.id,
        originalUrl: data.originalUrl,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error fetching short URL from Firebase:', error);

    return res.status(500).json({
      success: false,
      message: 'Error fetching short URL from Firebase',
      error: error.message,
      id,
      timestamp: new Date().toISOString(),
    });
  }
}

