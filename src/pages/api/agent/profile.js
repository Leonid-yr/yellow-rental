import { adminDb } from '../../../lib/firebase-admin';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const { uid } = req.query;

      if (!uid) {
        return res.status(400).json({ success: false, error: 'UID is required' });
      }

      const agentDoc = await adminDb.collection('agents').doc(uid).get();

      if (!agentDoc.exists) {
        return res.status(404).json({ success: false, exists: false });
      }

      return res.status(200).json({
        success: true,
        exists: true,
        data: agentDoc.data()
      });
    } catch (error) {
      console.error('Error fetching agent profile:', error);
      return res.status(500).json({ success: false, error: error.message });
    }
  }

  if (req.method === 'POST') {
    try {
      const { uid, email, fullName, telegramPhone, whatsappPhone, paymentMethod, language } = req.body;

      if (!uid || !email || !fullName || !paymentMethod) {
        return res.status(400).json({ 
          success: false, 
          error: 'UID, email, fullName, and paymentMethod are required' 
        });
      }

      if (!telegramPhone && !whatsappPhone) {
        return res.status(400).json({ 
          success: false, 
          error: 'At least one contact (Telegram or WhatsApp) is required' 
        });
      }

      const agentData = {
        uid,
        email,
        fullName,
        telegramPhone: telegramPhone || '',
        whatsappPhone: whatsappPhone || '',
        paymentMethod,
        language: language || 'ru', // По умолчанию русский, если не указан
        utmAgent: uid.slice(0, 8),
        createdAt: new Date().toISOString(),
      };

      await adminDb.collection('agents').doc(uid).set(agentData);

      // Отправляем уведомление в Telegram
      try {
        const telegramResponse = await fetch(`${process.env.NODE_ENV === 'production' 
          ? 'https://yellow-rental.com/api' 
          : 'http://192.168.11.229:3000/api'}/agent/telegram`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ agentData }),
        });

        if (!telegramResponse.ok) {
          console.error('Failed to send Telegram notification:', await telegramResponse.text());
        }
      } catch (telegramError) {
        console.error('Error sending Telegram notification:', telegramError);
        // Не прерываем создание профиля из-за ошибки Telegram
      }

      return res.status(200).json({
        success: true,
        message: 'Agent profile created successfully',
        data: agentData
      });
    } catch (error) {
      console.error('Error creating agent profile:', error);
      return res.status(500).json({ success: false, error: error.message });
    }
  }

  return res.status(405).json({ success: false, error: 'Method not allowed' });
}

