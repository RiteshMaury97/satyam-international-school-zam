import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

function getFirebaseConfig() {
  return {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyDPqy855nxaE94n0GcBdlO2VsJs3vKzSZI",
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "sisschool-974d8.firebaseapp.com",
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "sisschool-974d8",
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "sisschool-974d8.firebasestorage.app",
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "337488334279",
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:337488334279:web:aaf717babbc37bfff15de2",
    measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || "G-Q3WVLF3QVP",
  };
}

let clientApp: FirebaseApp | undefined;

export function getFirebaseClientApp(): FirebaseApp {
  if (clientApp) return clientApp;
  const config = getFirebaseConfig();
  clientApp = getApps().length > 0 ? getApp() : initializeApp(config);
  return clientApp;
}

export function getFirebaseAuth(): Auth {
  return getAuth(getFirebaseClientApp());
}

export function getFirebaseFirestore(): Firestore {
  return getFirestore(getFirebaseClientApp());
}
