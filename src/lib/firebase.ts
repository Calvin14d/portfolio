import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';

const firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

/**
 * The Firebase web config is safe to ship in client code; access to data is
 * controlled by Firestore security rules, not by hiding these values.
 */
export const isFirebaseConfigured = Boolean(
    firebaseConfig.apiKey &&
        firebaseConfig.authDomain &&
        firebaseConfig.projectId &&
        firebaseConfig.appId,
);

export interface FirebaseServices {
    app: FirebaseApp;
    auth: Auth;
    db: Firestore;
}

let services: FirebaseServices | null = null;

/**
 * Lazily initializes Firebase in the browser only, so static export/prerender
 * on the server never touches browser-only SDK internals.
 */
export function getFirebase(): FirebaseServices | null {
    if (!isFirebaseConfigured || typeof window === 'undefined') return null;
    if (services) return services;

    const app = getApps().length ? getApp() : initializeApp(firebaseConfig as Record<string, string>);
    services = {
        app,
        auth: getAuth(app),
        db: getFirestore(app),
    };
    return services;
}
