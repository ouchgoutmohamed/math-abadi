import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import firebaseConfig from '../../firebase-applet-config.json';

const DEFAULT_FIRESTORE_DATABASE_ID = '(default)';

const envFirebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
  firestoreDatabaseId: import.meta.env.VITE_FIREBASE_DATABASE_ID,
};

const hasEnvFirebaseConfig = Boolean(
  envFirebaseConfig.apiKey &&
    envFirebaseConfig.authDomain &&
    envFirebaseConfig.projectId &&
    envFirebaseConfig.appId &&
    envFirebaseConfig.storageBucket
);

const activeFirebaseConfig = hasEnvFirebaseConfig ? envFirebaseConfig : firebaseConfig;
const isBundledAiStudioProject = Boolean(firebaseConfig.projectId?.startsWith('gen-lang-client-'));
const isProductionBuild = import.meta.env.PROD;
const isUnsafeProductionFallback = isProductionBuild && !hasEnvFirebaseConfig && isBundledAiStudioProject;
const resolvedFirestoreDatabaseId = activeFirebaseConfig.firestoreDatabaseId || DEFAULT_FIRESTORE_DATABASE_ID;

export const firebaseRuntimeInfo = {
  projectId: activeFirebaseConfig.projectId,
  authDomain: activeFirebaseConfig.authDomain,
  storageBucket: activeFirebaseConfig.storageBucket,
  firestoreDatabaseId: resolvedFirestoreDatabaseId,
  configSource: hasEnvFirebaseConfig ? 'env' : 'bundled',
  isUnsafeProductionFallback,
};

if (isUnsafeProductionFallback) {
  console.error(
    [
      'Firebase env configuration is missing in production.',
      `The app is falling back to bundled AI Studio config for project "${firebaseConfig.projectId}".`,
      'Set VITE_FIREBASE_* variables in Vercel before using admin uploads or Firestore writes in production.',
    ].join(' ')
  );
}

// Initialize Firebase
const app = initializeApp(activeFirebaseConfig);

// Initialize Services
export const auth = getAuth(app);
export const defaultDb = getFirestore(app, DEFAULT_FIRESTORE_DATABASE_ID);
export const db =
  resolvedFirestoreDatabaseId === DEFAULT_FIRESTORE_DATABASE_ID
    ? defaultDb
    : getFirestore(app, resolvedFirestoreDatabaseId);
export const storage = getStorage(app);

// Connection Test
async function testConnection() {
  try {
    // We use a dummy doc to test connection
    await getDocFromServer(doc(db, '_internal_', 'connection_test'));
    console.log('Firestore connection verified');
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Firestore is offline. Please check your Firebase configuration.');
    }
    // Ignore other errors during connection test
  }
}

testConnection();

export default app;
