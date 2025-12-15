import { adminDb } from '../../../lib/firebase-admin';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const { uid } = req.query;

      if (!uid) {
        return res.status(400).json({ success: false, error: 'UID is required' });
      }

      const ownerDoc = await adminDb.collection('owners').doc(uid).get();

      if (!ownerDoc.exists) {
        return res.status(404).json({ success: false, exists: false });
      }

      return res.status(200).json({
        success: true,
        exists: true,
        data: ownerDoc.data()
      });
    } catch (error) {
      console.error('Error fetching owner profile:', error);
      return res.status(500).json({ success: false, error: error.message });
    }
  }

  if (req.method === 'POST') {
    try {
      const { 
        uid, 
        email, 
        language,
        lastName, 
        firstName, 
        birthDate, 
        whatsappPhone, 
        telegram, 
        passportPhotoUrls 
      } = req.body;

      if (!uid || !email || !lastName || !firstName || !birthDate) {
        return res.status(400).json({ 
          success: false, 
          error: 'UID, email, lastName, firstName, and birthDate are required' 
        });
      }

      if (!whatsappPhone && !telegram) {
        return res.status(400).json({ 
          success: false, 
          error: 'At least one contact method is required' 
        });
      }

      if (!passportPhotoUrls || passportPhotoUrls.length === 0) {
        return res.status(400).json({ 
          success: false, 
          error: 'Passport photo is required' 
        });
      }

      const ownerData = {
        uid,
        email,
        language: language || 'ru',
        lastName,
        firstName,
        birthDate,
        whatsappPhone: whatsappPhone || '',
        telegram: telegram || '',
        passportPhotoUrls,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await adminDb.collection('owners').doc(uid).set(ownerData);

      console.log('Owner profile created successfully:', uid);

      return res.status(200).json({
        success: true,
        message: 'Owner profile created successfully',
        data: ownerData
      });
    } catch (error) {
      console.error('Error creating owner profile:', error);
      return res.status(500).json({ success: false, error: error.message });
    }
  }

  if (req.method === 'PATCH') {
    try {
      const { uid, ...updateData } = req.body;

      if (!uid) {
        return res.status(400).json({ 
          success: false, 
          error: 'UID is required' 
        });
      }

      // Проверяем, существует ли профиль
      const ownerDoc = await adminDb.collection('owners').doc(uid).get();

      if (!ownerDoc.exists) {
        return res.status(404).json({ 
          success: false, 
          error: 'Owner profile not found' 
        });
      }

      // Обновляем данные
      await adminDb.collection('owners').doc(uid).update({
        ...updateData,
        updatedAt: new Date().toISOString(),
      });

      console.log('Owner profile updated successfully:', uid);

      return res.status(200).json({
        success: true,
        message: 'Owner profile updated successfully'
      });
    } catch (error) {
      console.error('Error updating owner profile:', error);
      return res.status(500).json({ success: false, error: error.message });
    }
  }

  return res.status(405).json({ success: false, error: 'Method not allowed' });
} 