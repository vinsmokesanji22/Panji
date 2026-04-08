import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, TextInput } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

// Pastikan path ini benar sesuai struktur folder lu
import { login } from '../../src/service/auth';

const SESSION_KEY = 'auth.session.email';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const normalizedEmail = useMemo(() => email.trim().toLowerCase(), [email]);

  // Cek kalau sudah login, langsung lempar ke Home
  useEffect(() => {
    let isMounted = true;
    (async () => {
      const sessionEmail = await AsyncStorage.getItem(SESSION_KEY);
      if (!isMounted) return;
      if (sessionEmail) {
        router.replace('/(tabs)');
      }
    })();
    return () => { isMounted = false; };
  }, [router]);

  const onLogin = async () => {
    // 1. Validasi Input
    if (!normalizedEmail || !password) {
      Alert.alert('Validasi', 'Email dan password wajib diisi.');
      return;
    }

    setLoading(true);

    try {
      // 2. Panggil fungsi login dari Firebase Service
      await login(normalizedEmail, password);
      
      // 3. Simpan sesi di AsyncStorage
      await AsyncStorage.setItem(SESSION_KEY, normalizedEmail);
      
      Alert.alert("Berhasil", "Login sukses");
      
      // 4. Pindah ke halaman utama
      router.replace('/(tabs)');
    } catch (error: any) {
      // Menangani error dari Firebase (contoh: user-not-found, wrong-password)
      Alert.alert("Login Gagal", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">Login</ThemedText>

      <ThemedView style={styles.form}>
        <ThemedText>Email</ThemedText>
        <TextInput
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          placeholder="email@contoh.com"
          style={styles.input}
          placeholderTextColor="#94a3b8"
        />

        <ThemedText>Password</ThemedText>
        <TextInput
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="password"
          style={styles.input}
          placeholderTextColor="#94a3b8"
        />

        <Pressable 
          style={[styles.primaryButton, { opacity: loading ? 0.7 : 1 }]} 
          onPress={onLogin}
          disabled={loading}
        >
          <ThemedText type="defaultSemiBold" style={styles.primaryButtonText}>
            {loading ? 'Sedang Masuk...' : 'Login'}
          </ThemedText>
        </Pressable>

        <Pressable onPress={() => router.push('/auth/register')}>
          <ThemedText type="link" style={{ textAlign: 'center', marginTop: 10 }}>
            Belum punya akun? Register
          </ThemedText>
        </Pressable>
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    backgroundColor: '#151718', // Sesuaikan tema dark lu
  },
  form: {
    gap: 12,
    marginTop: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: '#ffffff',
    backgroundColor: '#1e293b',
  },
  primaryButton: {
    marginTop: 10,
    backgroundColor: '#2563eb',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    elevation: 2,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 16,
  },
});