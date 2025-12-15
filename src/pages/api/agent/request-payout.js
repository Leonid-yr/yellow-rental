import { adminDb } from '../../../lib/firebase-admin';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  try {
    const { uid, amount } = req.body;

    if (!uid || !amount) {
      return res.status(400).json({ success: false, error: 'UID and amount are required' });
    }

    // Получаем текущий документ агента
    const agentRef = adminDb.collection('agents').doc(uid);
    const agentDoc = await agentRef.get();

    if (!agentDoc.exists) {
      return res.status(404).json({ success: false, error: 'Agent not found' });
    }

    const agentData = agentDoc.data();
    const currentPayoutRequests = agentData.payoutRequests || [];

    // Создаем новый запрос на выплату
    const newPayoutRequest = {
      requestDate: new Date().toISOString(),
      requestedAmount: amount
    };

    // Добавляем новый запрос в массив
    const updatedPayoutRequests = [...currentPayoutRequests, newPayoutRequest];

    // Обновляем документ агента
    await agentRef.update({
      payoutRequests: updatedPayoutRequests
    });

    return res.status(200).json({
      success: true,
      message: 'Payout request created successfully',
      data: newPayoutRequest
    });
  } catch (error) {
    console.error('Error creating payout request:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
}



