import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
// Ganti getFirestore dengan initializeFirestore dan tambahkan persistentLocalCache
import { initializeFirestore, persistentLocalCache } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyActhMoL5fp1CoqHwvLYDDJZX1gJRMCZ4w",
  authDomain: "belajar-bb70a.firebaseapp.com",
  projectId: "belajar-bb70a",
  storageBucket: "belajar-bb70a.firebasestorage.app",
  messagingSenderId: "984494823298",
  appId: "1:984494823298:web:d20f76a8affeaf1179e19b",
  measurementId: "G-5354WJPN3N"
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);

// GANTI BAGIAN INI:
const db = initializeFirestore(app, {
  localCache: persistentLocalCache()
});

export { auth, db };

