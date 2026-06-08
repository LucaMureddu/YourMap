// /lib/firebase/admin.ts (Autenticazione via variabile d'ambiente del Service Account)
import admin from 'firebase-admin';
import { getApps } from 'firebase-admin/app';

let adminAuth!: admin.auth.Auth;
let adminDb!: admin.firestore.Firestore;
let adminStorage!: admin.storage.Storage;

try {
  console.log("Tentativo di inizializzazione Firebase Admin (da variabile d'ambiente)...");

  if (!process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    throw new Error('FIREBASE_SERVICE_ACCOUNT_JSON variable di ambiente non impostata.');
  }

  const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);

  if (getApps().length === 0) {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    });
    console.log("Firebase Admin inizializzato CON SUCCESSO (da variabile d'ambiente).");
  }

  adminAuth = admin.auth();
  adminDb = admin.firestore();
  adminStorage = admin.storage();

} catch (error) {
  console.error("!!! ERRORE FATALE in /lib/firebase/admin.ts !!!", error);
  throw new Error(
    "Inizializzazione Firebase Admin fallita. Assicurati che la variabile d'ambiente FIREBASE_SERVICE_ACCOUNT_JSON sia impostata e contenga un JSON valido del Service Account."
  );
}

export { adminAuth, adminDb, adminStorage };