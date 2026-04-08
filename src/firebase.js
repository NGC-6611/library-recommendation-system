import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore, doc, updateDoc, arrayUnion, arrayRemove, getDoc, setDoc } from "firebase/firestore";
import { getAuth } from "firebase/auth";
// 1. ADD THIS IMPORT
import { getStorage } from "firebase/storage"; 

const firebaseConfig = {
  apiKey: "AIzaSyBVmzMYYHdEsMrcy2eJYJ0c0ovLIbVz2OA",
  authDomain: "lumina-library-d3a5e.firebaseapp.com",
  projectId: "lumina-library-d3a5e",
  storageBucket: "lumina-library-d3a5e.firebasestorage.app",
  messagingSenderId: "722989534674",
  appId: "1:722989534674:web:5dd171f995b1a4914d0c0b",
  measurementId: "G-BZFMB7B8K8"
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

export const db = getFirestore(app);
export const auth = getAuth(app);
// 2. EXPORT STORAGE
export const storage = getStorage(app); 

// ... (keep your toggleBookInLibrary function below)