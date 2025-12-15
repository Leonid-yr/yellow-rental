import { adminDb } from '../../lib/firebase-admin';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const { uid, role } = req.body;

    if (!uid || !role) {
      return res.status(400).json({ 
        message: 'UID and role are required',
        success: false 
      });
    }

    console.log("Запись роли пользователя:", { uid, role });

    // Записываем роль пользователя в коллекцию UserRole
    const userRoleData = {
      uid: uid,
      role: role,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await adminDb.collection('UserRole').doc(uid).set(userRoleData);

    console.log("Роль пользователя успешно записана в Firebase");

    return res.status(200).json({
      success: true,
      message: 'User role saved successfully',
      data: userRoleData
    });

  } catch (error) {
    console.error('Error saving user role:', error);
    return res.status(500).json({ 
      success: false,
      message: 'Failed to save user role',
      error: error.message 
    });
  }
}











