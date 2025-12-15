// API route для отправки уведомлений о новых агентах в Telegram
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const { agentData } = req.body;

    if (!agentData) {
      return res.status(400).json({ message: 'Agent data is required' });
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
    const message = formatAgentMessage(agentData);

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
      message: 'Agent notification sent successfully to all chats' 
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

// Функция для форматирования сообщения о новом агенте
function formatAgentMessage(agentData) {
  const {
    fullName,
    email,
    telegramPhone,
    whatsappPhone,
    paymentMethod,
    utmAgent,
    createdAt
  } = agentData;

  const formatDate = (dateString) => {
    if (!dateString) return 'Не указано';
    return new Date(dateString).toLocaleString('ru-RU');
  };

  const getPaymentMethodText = (method) => {
    const methods = {
      'thai-bank': 'На карту тайского банка в батах',
      'cash-thb': 'Наличными тайскими батами',
      'rub-card': 'Рублями на карту',
      'crypto-usdt': 'Криптовалютой (USDT)'
    };
    return methods[method] || method;
  };

  return `
🎯 <b>Добавлен новый агент:</b>

👤 <b>Имя:</b> ${fullName || 'Не указано'}
📧 <b>Электронная почта:</b> ${email || 'Не указано'}
📱 <b>Telegram:</b> ${telegramPhone || 'Не указано'}
📞 <b>Whatsapp:</b> ${whatsappPhone || 'Не указано'}
🌐 <b>Язык:</b> ${agentData.language || 'Не указано'}
💳 <b>Способ выплаты:</b> ${getPaymentMethodText(paymentMethod)}
🔗 <b>UTM код:</b> ${utmAgent || 'Не указано'}

⏰ <b>Время регистрации:</b> ${formatDate(createdAt)}
  `.trim();
}


