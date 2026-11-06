import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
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

// SECURITE (audit E-01) : une seule instance Firestore est desormais utilisee.
// L'ancien mecanisme de repli sur la base "(default)" a ete supprime : firebase.json ne
// deploie firestore.rules que sur la base nommee, la base (default) etait donc lue par
// l'application alors qu'aucune regle n'y est potentiellement deployee.
export const db = getFirestore(app, resolvedFirestoreDatabaseId);

export const storage = getStorage(app);

// SECURITE (audit M-04) : l'ancien testConnection() declenchait une lecture Firestore sur
// la collection `_internal_` a chaque chargement de page, pour chaque visiteur. Aucune
// regle ne couvre cette collection : la requete etait systematiquement refusee (aller-retour
// inutile sur le chemin critique de rendu, erreur permanente en console, et bruit constant
// dans les journaux Firebase masquant les vraies tentatives d'acces non autorisees).
// Le diagnostic est desormais limite au mode developpement et cible un document reellement
// lisible (settings/site est public selon les regles).
if (import.meta.env.DEV) {
  void import('firebase/firestore')
    .then(({ doc, getDocFromServer }) => getDocFromServer(doc(db, 'settings', 'site')))
    .then(() => console.debug('[firebase] Connexion Firestore verifiee'))
    .catch((error) => console.warn('[firebase] Firestore injoignable :', error));
}
