import { adminStorage } from '../../../lib/firebase-admin';

export default async function handler(req, res) {
  console.log('📁 Upload file API called');
  
  if (req.method !== 'POST') {
    console.log('❌ Method not allowed:', req.method);
    return res.status(405).json({
      success: false,
      error: 'Method not allowed'
    });
  }

  // Проверяем, что Firebase Admin Storage инициализирован
  if (!adminStorage) {
    console.error('❌ Firebase Admin Storage not initialized');
    return res.status(500).json({
      success: false,
      error: 'Storage connection failed'
    });
  }

  console.log('✅ Firebase Admin Storage initialized');

  try {
    const { file, path } = req.body;
    console.log('📋 Request data:', { 
      hasFile: !!file, 
      fileSize: file ? file.length : 0, 
      path: path 
    });

    if (!file || !path) {
      console.log('❌ Missing file or path');
      return res.status(400).json({
        success: false,
        error: 'File and path are required'
      });
    }

    // Конвертируем base64 в Buffer для загрузки
    const fileBuffer = Buffer.from(file, 'base64');
    console.log('📦 File buffer size:', fileBuffer.length);
    
    // Создаем ссылку на файл в Firebase Storage
    const bucket = adminStorage.bucket();
    console.log('🪣 Bucket name:', bucket.name);
    
    const fileRef = bucket.file(path);
    console.log('📄 File reference created for path:', path);
    
    // Загружаем файл
    console.log('⬆️ Starting file upload...');
    await fileRef.save(fileBuffer, {
      metadata: {
        contentType: 'application/octet-stream',
      },
    });
    console.log('✅ File uploaded successfully');
    
    // Получаем URL для скачивания
    console.log('🔗 Getting signed URL...');
    const [downloadURL] = await fileRef.getSignedUrl({
      action: 'read',
      expires: '03-01-2500', // Очень далекая дата
    });
    console.log('✅ Signed URL generated');

    return res.status(200).json({
      success: true,
      data: {
        url: downloadURL,
        path: path
      }
    });

  } catch (error) {
    console.error('❌ Error uploading file:', error);
    console.error('❌ Error stack:', error.stack);
    return res.status(500).json({
      success: false,
      error: 'Failed to upload file',
      details: error.message
    });
  }
}
