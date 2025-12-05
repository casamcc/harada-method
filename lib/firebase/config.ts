import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';

// Firebase configuration from environment variables
// Falls back to empty strings during build (won't be used server-side)
function getFirebaseConfig() {
  // Only access process.env in browser
  if (typeof window !== 'undefined') {
    return {
      apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyC08QRx2hahzopj46GKlED2wWSS_11-OuU",
      authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "trading-dashboard-f53d9.firebaseapp.com",
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "trading-dashboard-f53d9",
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "trading-dashboard-f53d9.firebasestorage.app",
      messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "456393210855",
      appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:456393210855:web:41b2fd600a35122b6bdb42",
      measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || "G-KCN1H8TMK9"
    };
  }
  // Return fallback config during SSR/build
  return {
    apiKey: "AIzaSyC08QRx2hahzopj46GKlED2wWSS_11-OuU",
    authDomain: "trading-dashboard-f53d9.firebaseapp.com",
    projectId: "trading-dashboard-f53d9",
    storageBucket: "trading-dashboard-f53d9.firebasestorage.app",
    messagingSenderId: "456393210855",
    appId: "1:456393210855:web:41b2fd600a35122b6bdb42",
    measurementId: "G-KCN1H8TMK9"
  };
}

// Initialize Firebase lazily (only in browser, not during build)
let app: FirebaseApp | undefined;
let auth: Auth | undefined;
let db: Firestore | undefined;

function initializeFirebase() {
  if (typeof window === 'undefined') {
    return; // Skip during SSR/build
  }

  const config = getFirebaseConfig();

  if (!getApps().length) {
    try {
      app = initializeApp(config);
      auth = getAuth(app);
      db = getFirestore(app);
      console.log('Firebase initialized successfully with project:', config.projectId);
    } catch (error) {
      console.error('Error initializing Firebase:', error);
    }
  } else {
    app = getApps()[0];
    auth = getAuth(app);
    db = getFirestore(app);
  }
}

// Initialize on module load if in browser
if (typeof window !== 'undefined') {
  initializeFirebase();
}

// Export with fallback for build time
export { app, auth, db };

