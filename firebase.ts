// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getMessaging, getToken, onMessage, isSupported } from "firebase/messaging";
import { getAnalytics } from "firebase/analytics";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAIsQbcA8j02yd5yC76ausbsM9a4qhAcPI",
  authDomain: "mariyacakehouse-d9168.firebaseapp.com",
  projectId: "mariyacakehouse-d9168",
  storageBucket: "mariyacakehouse-d9168.firebasestorage.app",
  messagingSenderId: "562572047582",
  appId: "1:562572047582:web:d8c94bfe252febcde5be4f",
  measurementId: "G-YEJ957FVK9"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = typeof window !== 'undefined' ? getAnalytics(app) : null;

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);

// Initialize Firebase Cloud Messaging (only in browser)
let messaging: ReturnType<typeof getMessaging> | null = null;

if (typeof window !== 'undefined') {
  isSupported().then((supported) => {
    if (supported) {
      messaging = getMessaging(app);
    }
  }).catch((error) => {
    console.error("FCM not supported:", error);
  });
}

export { messaging, getToken, onMessage };