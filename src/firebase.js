// firebase.js
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAnalytics, isSupported as isAnalyticsSupported } from "firebase/analytics";
import { getAuth, GoogleAuthProvider, FacebookAuthProvider, OAuthProvider } from "firebase/auth";

// ✅ Your Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCACKKBOoecFOTZKJErYxJvVbYCbx-Yewc",
  authDomain: "ploom-vendor.firebaseapp.com",
  projectId: "ploom-vendor",
  storageBucket: "ploom-vendor.appspot.com",
  messagingSenderId: "240937859038",
  appId: "1:240937859038:web:742d952d4850deaa884f4f",
  measurementId: "G-B2WXKEV9FZ",
};

// ✅ Initialize Firebase safely (avoid duplicate app errors)
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// ✅ Initialize Analytics (only if supported)
let analytics = null;
if (typeof window !== "undefined") {
  isAnalyticsSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  });
}

// ✅ Firebase Auth & Providers
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const facebookProvider = new FacebookAuthProvider();

// ✅ Apple Auth Provider
export const appleProvider = new OAuthProvider('apple.com');
// Configure Apple provider scopes
appleProvider.addScope('email');
appleProvider.addScope('name');

export { app, analytics };