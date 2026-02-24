import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyCAEUMKo9PPTyo4d1WIz3EStc9PZEKF8nY",
  authDomain: "alisword-ed0ee.firebaseapp.com",
  projectId: "alisword-ed0ee",
  storageBucket: "alisword-ed0ee.firebasestorage.app",
  messagingSenderId: "560985783688",
  appId: "1:560985783688:web:dbfdb43f17777fa1d40e3d",
  measurementId: "G-BM8PDDV3JR"
};

const app = initializeApp(firebaseConfig);
if (typeof window !== 'undefined') {
  getAnalytics(app);
}
console.log("Firebase initialized for project:", firebaseConfig.projectId);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
