import { adminDb } from '../../lib/firebase-admin';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const { uid } = req.query;

    if (!uid) {
      return res.status(400).json({ message: 'User ID is required' });
    }

    console.log("Запрос на получение роли пользователя:", uid);

    // Сначала проверяем коллекцию UserRole
    const userRoleDoc = await adminDb.collection('UserRole').doc(uid).get();
    
    if (userRoleDoc.exists) {
      const userRoleData = userRoleDoc.data();
      console.log("Роль пользователя найдена в UserRole:", userRoleData);
      
      return res.status(200).json({
        uid: userRoleData.uid || uid,
        role: userRoleData.role,
        createdAt: userRoleData.createdAt,
        exists: true,
        ...userRoleData
      });
    }

    // Если не найдено в UserRole, проверяем старую коллекцию users
    const userDoc = await adminDb.collection('users').doc(uid).get();
    
    if (userDoc.exists) {
      const userData = userDoc.data();
      console.log("Пользователь найден в старой коллекции users:", userData);
      
      return res.status(200).json({
        uid: userData.uid || uid,
        email: userData.email,
        role: userData.role || 'agent',
        createdAt: userData.createdAt,
        exists: true,
        ...userData
      });
    }

    // Если не найдено нигде, устанавливаем роль по умолчанию
    console.log("Пользователь не найден, устанавливаем роль по умолчанию: agent");
    return res.status(200).json({
      uid: uid,
      role: 'agent', // По умолчанию роль агента
      exists: false
    });

  } catch (error) {
    console.error('Error fetching user role:', error);
    return res.status(500).json({ 
      message: 'Failed to fetch user role',
      error: error.message 
    });
  }
}
