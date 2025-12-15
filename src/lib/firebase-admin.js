import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';

// Конфигурация Firebase Admin SDK
const firebaseAdminConfig = {
  type: "service_account",
  project_id: "crm-rent-6beb0",
  private_key_id: "9c85da67ff",
  private_key: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  client_email: "firebase-adminsdk-p2mvc@crm-rent-6beb0.iam.gserviceaccount.com",
  client_id: "your-client-id",
  auth_uri: "https://accounts.google.com/o/oauth2/auth",
  token_uri: "https://oauth2.googleapis.com/token",
  auth_provider_x509_cert_url: "https://www.googleapis.com/oauth2/v1/certs",
  client_x509_cert_url: "https://www.googleapis.com/robot/v1/metadata/x509/firebase-adminsdk-p2mvc%40crm-rent-6beb0.iam.gserviceaccount.com"
};

// Инициализация Firebase Admin SDK
let adminApp;
let adminDb;
let adminStorage;

try {
  // Проверяем, не инициализировано ли уже приложение
  if (getApps().length === 0) {
    adminApp = initializeApp({
      credential: cert(firebaseAdminConfig),
      projectId: 'crm-rent-6beb0'
    });
  } else {
    adminApp = getApps()[0];
  }
  
  adminDb = getFirestore(adminApp);
  adminStorage = getStorage(adminApp);
  console.log('✅ Firebase Admin SDK initialized successfully');
  console.log('✅ Firestore initialized:', !!adminDb);
  console.log('✅ Storage initialized:', !!adminStorage);
} catch (error) {
  console.error('❌ Error initializing Firebase Admin SDK:', error);
  throw error;
}

export { adminDb, adminStorage };
export default adminApp;

