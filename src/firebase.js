// Firebase configuration for CityPulse

import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCDKE3I6KUbPqiydhJZK05Z3fDxMGEzleQ",
  authDomain: "citypulse-f1f1b.firebaseapp.com",
  projectId: "citypulse-f1f1b",
  storageBucket: "citypulse-f1f1b.firebasestorage.app",
  messagingSenderId: "15843226085",
  appId: "1:15843226085:web:88c7c2353fd8076423bf0c",
  measurementId: "G-7NSWE69ZQT",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db };
export default app;
