import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

// IMPORT TOOLS - Pastikan path ini benar sesuai folder lu
import { register } from '../../src/service/auth';
import { saveUserToFirestore } from '../../src/service/database';

const SESSION_KEY = 'auth.session.email';

export default function RegisterScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Memastikan email bersih dari spasi dan huruf kecil semua
  const normalizedEmail = useMemo(() => email.trim().toLowerCase(), [email]);

  const handleRegisterAction = async () => {
    // 1. Validasi Awal
    if (!normalizedEmail || !password) {
      Alert.alert('Validasi', 'Email dan password wajib diisi.');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Validasi', 'Password minimal 6 karakter.');
      return;
    }

    setLoading(true);

    try {
      console.log("--- MEMULAI PROSES REGISTRASI ---");
      
      // LANGKAH 1: FIREBASE AUTHENTICATION
      console.log("Step 1: Mendaftarkan ke Firebase Auth...");
      const userCredential = await register(normalizedEmail, password);
      const user = userCredential.user;
      
      if (!user) throw new Error("Gagal mendapatkan data user setelah Auth.");
      console.log("Auth Berhasil! UID:", user.uid);

      // LANGKAH 2: SIMPAN KE FIRESTORE
      // Kita bungkus datanya di variabel biar gak kosong pas dikirim
      const dataKeFirestore = {
        uid: user.uid,
        email: normalizedEmail,
        username: normalizedEmail.split('@')[0],
        role: 'user',
        createdAt: new Date().toISOString(),
      };

      console.log("Step 2: Mengirim data ke Firestore Koleksi 'user'...");
      console.log("Data yang dikirim:", dataKeFirestore);

      try {
        await saveUserToFirestore(user.uid, dataKeFirestore);
        console.log("Firestore Berhasil Disimpan!");
      } catch (dbError: any) {
        console.error("Kritikal Error Database:", dbError);
        // Jika Auth sukses tapi DB gagal, jangan lanjuti ke login dulu
        throw new Error("Akun terdaftar, tapi gagal buat profil di database: " + dbError.message);
      }
      
      // LANGKAH 3: SIMPAN SESI LOKAL
      await AsyncStorage.setItem(SESSION_KEY, normalizedEmail);
      console.log("Step 3: Sesi lokal disimpan.");
      
      // LANGKAH 4: PINDAH KE HALAMAN UTAMA
      console.log("Step 4: Navigasi ke Dashboard...");
      
      // Kasih jeda dikit biar Firestore selesai proses "writing" di server
      setTimeout(() => {
        setLoading(false);
        Alert.alert("Berhasil", "Akun & Profil berhasil dibuat!", [
          { text: "Lanjut", onPress: () => router.replace('/(tabs)') }
        ]);
      }, 800);
      
    } catch (error: any) {
      setLoading(false);
      console.error("Registrasi Gagal Total:", error.message);
      
      let errorMsg = error.message;
      if (error.code === 'auth/email-already-in-use') {
        errorMsg = "Email ini sudah terdaftar. Gunakan email lain.";
      }
      
      Alert.alert("Gagal", errorMsg);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
      style={styles.flexContainer}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <ThemedView style={styles.container}>
          <ThemedText style={styles.title}>Buat Akun Baru</ThemedText>
          
          <ThemedView style={styles.form}>
            <ThemedText style={styles.label}>Email Address</ThemedText>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="Masukkan email..."
              placeholderTextColor="#94a3b8"
              style={styles.input}
              autoCapitalize="none"
              keyboardType="email-address"
            />

            <ThemedText style={styles.label}>Password</ThemedText>
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Minimal 6 karakter"
              placeholderTextColor="#94a3b8"
              secureTextEntry
              style={styles.input}
            />

            <Pressable 
              style={[styles.primaryButton, { opacity: loading ? 0.7 : 1 }]} 
              onPress={handleRegisterAction}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <ThemedText style={styles.buttonText}>Daftar Sekarang</ThemedText>
              )}
            </Pressable>

            <Pressable onPress={() => router.push('/auth/login')} style={styles.linkButton}>
              <ThemedText style={styles.linkText}>
                Sudah punya akun? <ThemedText style={styles.linkTextBold}>Login</ThemedText>
              </ThemedText>
            </Pressable>
          </ThemedView>
        </ThemedView>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flexContainer: { flex: 1 },
  scrollContent: { flexGrow: 1 },
  container: { flex: 1, padding: 30, justifyContent: 'center', backgroundColor: '#0f172a' },
  title: { fontSize: 28, color: '#059669', marginBottom: 30, textAlign: 'center', fontWeight: 'bold' },
  form: { gap: 15 },
  label: { color: '#fff', fontSize: 14, marginBottom: -10, marginLeft: 5 },
  input: { backgroundColor: '#1e293b', color: '#fff', padding: 18, borderRadius: 15, fontSize: 16, borderWidth: 1, borderColor: '#334155' },
  primaryButton: { backgroundColor: '#059669', padding: 18, borderRadius: 15, alignItems: 'center', marginTop: 10 },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  linkButton: { marginTop: 15, alignItems: 'center' },
  linkText: { color: '#94a3b8', fontSize: 14 },
  linkTextBold: { color: '#059669', fontWeight: 'bold' }
});