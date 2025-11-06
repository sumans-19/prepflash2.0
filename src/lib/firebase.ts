
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, GithubAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getAnalytics } from 'firebase/analytics';

// Your Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDdCOvy47lHFVnmTSOBAaUHCDyP_Td8NOc",
  authDomain: "prepflashmain.firebaseapp.com",
  projectId: "prepflashmain",
  storageBucket: "prepflashmain.firebasestorage.app",
  messagingSenderId: "39743139205",
  appId: "1:39743139205:web:2558a7dc21b890a345e8ec",
  measurementId: "G-NSEGED625J"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
// Only enable analytics in production to avoid blocked requests during development
export const analytics = typeof window !== 'undefined' && import.meta.env.PROD ? getAnalytics(app) : null;

// Initialize auth providers
export const googleProvider = new GoogleAuthProvider();
export const githubProvider = new GithubAuthProvider();

export default app;