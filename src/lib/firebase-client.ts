import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

function getFirebaseConfig() {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  const authDomain = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN;
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

  if (!apiKey || !authDomain || !projectId) {
    throw new Error(
      "Firebase client configuration is missing. Add the public Firebase values to your environment.",
    );
  }

  return { apiKey, authDomain, projectId };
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
