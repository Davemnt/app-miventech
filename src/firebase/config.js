// INSTRUCCIONES PARA CONFIGURAR FIREBASE:
// 
// 1. Ve a https://console.firebase.google.com
// 2. Crea un nuevo proyecto o selecciona uno existente
// 3. En el menú lateral, ve a "Project Settings" (ícono de engranaje)
// 4. En la sección "Your apps", selecciona "</>" (Web app)
// 5. Registra la app con un nombre (ej: "Servicio Técnico")
// 6. Copia la configuración que aparece
// 7. Crea un archivo .env en la raíz del proyecto copiando .env.example
// 8. Pega los valores en el archivo .env
//
// CONFIGURAR SERVICIOS:
// - Authentication: Habilita Email/Password en Firebase Console > Authentication > Sign-in method
// - Firestore Database: Crea la base de datos en modo de producción
// - Storage: Habilita Firebase Storage
// - Hosting (opcional): Para desplegar la app
//
// CONFIGURAR USUARIO ADMIN:
// 1. Registra un usuario desde Firebase Console > Authentication
// 2. Copia el UID del usuario
// 3. En Firestore, crea la colección 'users' y un documento con el UID
// 4. Añade el campo: { role: 'admin', email: 'admin@example.com' }
// 5. (Opcional) Configura Custom Claims con Cloud Functions para mayor seguridad

import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Configuración de Firebase (se obtiene de las variables de entorno)
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

// Validar que todas las variables están configuradas
const validateConfig = () => {
  const required = [
    'VITE_FIREBASE_API_KEY',
    'VITE_FIREBASE_AUTH_DOMAIN',
    'VITE_FIREBASE_PROJECT_ID',
    'VITE_FIREBASE_STORAGE_BUCKET',
    'VITE_FIREBASE_MESSAGING_SENDER_ID',
    'VITE_FIREBASE_APP_ID'
  ];
  
  const missing = required.filter(key => !import.meta.env[key]);
  
  if (missing.length > 0) {
    console.error('❌ Faltan variables de entorno:', missing.join(', '));
    console.error('📝 Por favor, copia .env.example a .env y configura tus credenciales de Firebase');
    throw new Error('Firebase no está configurado. Revisa el archivo .env');
  }
};

// Validar configuración en desarrollo
if (import.meta.env.DEV) {
  validateConfig();
}

// Inicializar Firebase
const app = initializeApp(firebaseConfig);

// Inicializar servicios
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Exportar la app por si se necesita
export default app;
