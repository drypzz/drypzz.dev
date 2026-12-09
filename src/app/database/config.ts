import { initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getStorage, type FirebaseStorage } from "firebase/storage";
import {
  getDatabase,
  type Database,
  ref,
  get,
  child,
  set,
  onValue,
  remove,
  runTransaction,
} from "firebase/database";
import { getAnalytics, isSupported, type Analytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_AUTH_DOMAIN,
  databaseURL: process.env.NEXT_PUBLIC_DATABASE_URL,
  projectId: process.env.NEXT_PUBLIC_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_MEASUREMENT_ID,
};

const isConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.databaseURL
);

let app: FirebaseApp | undefined;
let db = undefined as unknown as Database;
let auth = undefined as unknown as Auth;
let storage = undefined as unknown as FirebaseStorage;
let analytics: Analytics | undefined;

// Client components are also rendered on the server (SSR/SSG). Booting the
// Firebase app there is useless — every consumer only touches `auth`, `db` or
// `storage` inside effects/handlers — and it produced IndexedDB heartbeat
// noise plus a throwaway app instance on every server render.
const canInitialize = isConfigured && typeof window !== "undefined";

if (canInitialize) {
  app = initializeApp(firebaseConfig);
  db = getDatabase(app);
  auth = getAuth(app);
  storage = getStorage(app);

  if (typeof window !== "undefined" && firebaseConfig.measurementId) {
    isSupported().then((supported) => {
      if (supported && app) {
        analytics = getAnalytics(app);
      }
    });
  }
} else if (!isConfigured && process.env.NODE_ENV !== "production") {
  console.warn(
    "[firebase] Credenciais ausentes. Defina NEXT_PUBLIC_API_KEY, NEXT_PUBLIC_PROJECT_ID e NEXT_PUBLIC_DATABASE_URL para habilitar os dados."
  );
}

export { app, db, ref, get, child, set, auth, onValue, remove, storage, analytics, runTransaction };
