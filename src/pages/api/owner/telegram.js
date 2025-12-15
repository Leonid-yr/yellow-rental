export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const { ownerData } = req.body;

    if (!ownerData) {
      return res.status(400).json({ message: 'Owner data is required' });
    }

    const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
    const CHAT_IDS = ['448028622', '7693445480']; // Те же чаты что и для агентов

    if (!BOT_TOKEN) {
      return res.status(500).json({
        success: false,
        message: 'Telegram bot token is not configured'
      });
    }

    const message = formatOwnerMessage(ownerData);

    const sendPromises = CHAT_IDS.map(async (chatId) => {
      try {
        const response = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            chat_id: chatId,
            text: message,
            parse_mode: 'HTML',
          }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(`Telegram API error: ${errorData.description || response.statusText}`);
        }

        return await response.json();
      } catch (error) {
        console.error(`Error sending message to chat ${chatId}:`, error);
        throw error;
      }
    });

    await Promise.all(sendPromises);

    res.status(200).json({
      success: true,
      message: 'Owner notification sent successfully to all chats'
    });

  } catch (error) {
    console.error('Error sending owner Telegram notification:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send owner notification',
      error: error.message
    });
  }
}

function formatOwnerMessage(ownerData) {
  const { 
    lastName, 
    firstName, 
    birthDate, 
    whatsappPhone, 
    telegram, 
    email, 
    language 
  } = ownerData;

  return `
🚗 <b>Новый владелец транспорта:</b>

👤 <b>Фамилия и имя:</b> ${lastName} ${firstName}
📅 <b>Дата рождения:</b> ${new Date(birthDate).toLocaleDateString('ru-RU')}
📱 <b>WhatsApp:</b> ${whatsappPhone || 'Не указан'}
💬 <b>Telegram:</b> ${telegram || 'Не указан'}
📧 <b>Электронная почта:</b> ${email}
🌐 <b>Язык:</b> ${language || 'Не указан'}

⏰ <b>Время регистрации:</b> ${new Date().toLocaleString('ru-RU')}
  `.trim();
}











