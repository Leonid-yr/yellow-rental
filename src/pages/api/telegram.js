// API route для отправки сообщений в Telegram
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const { bookingData } = req.body;

    if (!bookingData) {
      return res.status(400).json({ message: 'Booking data is required' });
    }

    // Данные бота
    const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
    const CHAT_IDS = ['448028622', '7693445480']; // Второй чат тестовый

    if (!BOT_TOKEN) {
      return res.status(500).json({ 
        success: false, 
        message: 'Telegram bot token is not configured' 
      });
    }

    // Формируем сообщение
    const message = formatBookingMessage(bookingData);

    // Отправляем сообщения во все чаты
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

    // Ждем отправки во все чаты
    await Promise.all(sendPromises);

    res.status(200).json({ 
      success: true, 
      message: 'Messages sent successfully to all chats' 
    });

  } catch (error) {
    console.error('Error sending Telegram messages:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to send messages', 
      error: error.message 
    });
  }
}

// Функция для форматирования сообщения о бронировании
function formatBookingMessage(bookingData) {
  const {
    itemName,
    startDate,
    startTime,
    endDate,
    endTime,
    color,
    helmets,
    deliveryLocation,
    deliveryAddress,
    rentalAmount,
    deliveryAmount,
    deposit,
    customerName,
    whatsappPhone,
    telegramPhone,
    comment,
    regNumber,
    lang
  } = bookingData;

  const formatDate = (dateString) => {
    if (!dateString) return 'Не указано';
    return new Date(dateString).toLocaleDateString('ru-RU');
  };

  return `
🚗 <b>Новое бронирование</b>

📋 <b>Детали бронирования:</b>
• Транспорт: ${itemName  || 'Не указано'}
• Номер скутера: ${regNumber || 'Не указано'}
• Цвет: ${color || 'Не указано'}
• Количество шлемов: ${helmets || 'Не указано'}
• Дата получения: ${formatDate(startDate)} в ${startTime || 'Не указано'}
• Дата возврата: ${formatDate(endDate)} в ${endTime || 'Не указано'}
• Место получения: ${deliveryLocation || 'Не указано'}${deliveryAddress ? `, ${deliveryAddress}` : ''}

💰 <b>Стоимость:</b>
• Стоимость аренды: ${rentalAmount || 'Не указано'} THB
• Доставка: ${deliveryAmount || 'Нет'} THB
• Депозит: ${deposit || 'Не указано'}

👤 <b>Контактные данные:</b>
• Имя клиента: ${customerName || 'Не указано'}
• Язык: ${lang || 'Не указано'}
• WhatsApp: ${whatsappPhone || 'Не указано'}
• Telegram: ${telegramPhone || 'Не указано'}
• Комментарий: ${comment || 'Не указано'}


⏰ <b>Время бронирования:</b> ${new Date().toLocaleString('ru-RU')}
  `.trim();
}
