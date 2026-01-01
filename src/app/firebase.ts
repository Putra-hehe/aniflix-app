// Firebase initialization for the Streamflix app.
//
// This module centralizes the setup of Firebase services. It imports the
// necessary SDKs and initializes an app instance using the configuration
// provided by the user. Other modules can import specific services
// (auth, firestore, storage) from this file to interact with Firebase.

import { initializeApp } from 'firebase/app';
import { getAnalytics } from 'firebase/analytics';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Firebase configuration. Values are read from environment variables so that
// sensitive credentials are not hard‑coded in the repository. When using
// Vite, only variables prefixed with `VITE_` are exposed to the client.
// See `.env.example` for a template and https://vitejs.dev/guide/env-and-mode.html.
// Attempt to read each Firebase config value from environment variables. If a value
// is undefined, fall back to the example configuration provided in `.env.example`.
const firebaseConfig = {
  apiKey:
    import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyBkpaRyiSHLeZLpr5Ly0xyiL3qsmZxrR5M',
  authDomain:
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'animestream-b49b9.firebaseapp.com',
  projectId:
    import.meta.env.VITE_FIREBASE_PROJECT_ID || 'animestream-b49b9',
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'animestream-b49b9.firebasestorage.app',
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '157643150682',
  appId:
    import.meta.env.VITE_FIREBASE_APP_ID || '1:157643150682:web:b3cf0736906902d289cf63',
  measurementId:
    import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-B38570Z9Z2',
};

// Initialize Firebase app. This should be called once during the application
// lifecycle. If called multiple times, Firebase will reuse the existing
// instance.
const app = initializeApp(firebaseConfig);

// Analytics is optional; it will only work in environments where it is
// supported (e.g. browsers with cookie access). If you do not need
// analytics, you can omit this import.
const analytics = getAnalytics(app);

// Expose commonly used Firebase services. These can be imported
// throughout the app wherever Firebase interactions are needed.
const auth = getAuth(app);
const firestore = getFirestore(app);
const storage = getStorage(app);

export { app, analytics, auth, firestore, storage };