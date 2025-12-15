import { adminDb } from '../../lib/firebase-admin';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const { url } = req.query;

    // Если передан URL, возвращаем конкретную статью
    if (url && !Array.isArray(url)) {
      const articlesSnapshot = await adminDb.collection('articles').get();
      let article = null;
      
      articlesSnapshot.forEach((doc) => {
        const data = doc.data();
        if (data.url === url) {
          article = {
            id: doc.id,
            ...data
          };
        }
      });

      if (!article) {
        return res.status(404).json({
          success: false,
          message: 'Article not found',
          url,
          timestamp: new Date().toISOString()
        });
      }

      return res.status(200).json({
        success: true,
        data: article,
        timestamp: new Date().toISOString(),
        source: 'Firebase Admin SDK'
      });
    }

    // Получаем все документы из коллекции 'articles' используя Admin SDK
    const articlesSnapshot = await adminDb.collection('articles').get();
    
    const articles = [];
    articlesSnapshot.forEach((doc) => {
      articles.push({
        id: doc.id,
        ...doc.data()
      });
    });

    return res.status(200).json({
      success: true,
      data: articles,
      count: articles.length,
      timestamp: new Date().toISOString(),
      source: 'Firebase Admin SDK'
    });

  } catch (error) {
    console.error('❌ Error fetching articles from Firebase:', error);
    return res.status(500).json({
      success: false,
      message: 'Error fetching articles from Firebase',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
}









