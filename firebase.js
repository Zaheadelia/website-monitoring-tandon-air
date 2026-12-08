import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCYdiBHhA-QycTH1w9IhWj6PFSZPmcR9m8",
  authDomain: "monitoring-tangki-air-4f736.firebaseapp.com",
  databaseURL: "https://monitoring-tangki-air-4f736-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "monitoring-tangki-air-4f736",
  storageBucket: "monitoring-tangki-air-4f736.firebasestorage.app",
  messagingSenderId: "297177583235",
  appId: "1:297177583235:web:8f67d4a12bbefc4f9e55b6",
  measurementId: "G-VSF4F1RRJZ"
};

const app = initializeApp(firebaseConfig);

export const database = getDatabase(app);
export const auth = getAuth(app);