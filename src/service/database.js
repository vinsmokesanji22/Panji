import { doc, setDoc } from "firebase/firestore";
import { db } from "../config/firebase"; // Sesuaikan path ini dengan folder lu

export const saveUserToFirestore = async (uid, data) => {
  try {
    const userRef = doc(db, "user", uid); // Koleksi 'user'
    
    // Pastikan pakai ...data supaya semua yang lu kirim masuk ke Firestore
    await setDoc(userRef, {
      ...data, 
      updatedAt: new Date().toISOString(),
    });
    
    console.log("Data berhasil masuk!");
  } catch (error) {
    console.error("Gagal:", error);
    throw error;
  }
};