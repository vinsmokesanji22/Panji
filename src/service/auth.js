import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut
} from "firebase/auth";
import { auth } from "../config/firebase";

const SESSION_KEY = 'auth.session.email';

// 1. REGISTER (Gue tambahin return biar bisa dapet UID buat Firestore)
export const register = async (email, password) => {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    return userCredential; // Mengembalikan data user setelah berhasil daftar
  } catch (error) {
    console.error("Auth Register Error:", error.message);
    throw error;
  }
};

// 2. LOGIN
export const login = async (email, password) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential;
  } catch (error) {
    console.error("Auth Login Error:", error.message);
    throw error;
  }
};

// 3. LOGOUT
export const logout = async () => {
  try {
    // Keluar dari Firebase
    await signOut(auth);
    
    // Hapus sesi lokal di HP
    await AsyncStorage.removeItem(SESSION_KEY);
    
    console.log("Logout sukses & Storage dibersihkan");
  } catch (error) {
    console.error("Logout gagal:", error.message);
    throw error;
  }
};

// Listener untuk memantau status login (Opsional buat debugging)
onAuthStateChanged(auth, (user) => {
  if (user) {
    console.log("Firebase Auth State: Logged in as", user.email);
  } else {
    console.log("Firebase Auth State: Logged out");
  }
});