import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';

// Firebase configuration from environment variables
// Falls back to empty strings during build (won't be used server-side)
function getFirebaseConfig() {
  // Only access process.env in browser
  if (typeof window !== 'undefined') {
    const config = {
      apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
      authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
      appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
      measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID
    };

    // Validate that all required config values are present
    if (!config.apiKey || !config.projectId) {
      throw new Error('Missing required Firebase configuration. Please set NEXT_PUBLIC_FIREBASE_API_KEY and NEXT_PUBLIC_FIREBASE_PROJECT_ID environment variables.');
    }

    return config;
  }
  // Return empty config during SSR/build (won't be used)
  return {
    apiKey: '',
    authDomain: '',
    projectId: '',
    storageBucket: '',
    messagingSenderId: '',
    appId: '',
    measurementId: ''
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

