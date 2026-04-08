import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { logout } from '@/src/service/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { Alert, Pressable, StyleSheet } from 'react-native';

export default function WelcomeScreen() {
  const router = useRouter();

  // Tambahkan pengecekan otomatis: 
  // Jika sudah ada sesi, langsung lempar ke dashboard (tabs)
  useEffect(() => {
    const checkSession = async () => {
      const session = await AsyncStorage.getItem('auth.session.email');
      if (session) {
        router.replace('/(tabs)');
      }
    };
    checkSession();
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      Alert.alert("Sesi Bersih", "Sekarang silakan coba masuk ke halaman Login.");
    } catch (error: any) {
      // Jika gagal, setidaknya bersihkan storage lokal secara paksa
      await AsyncStorage.removeItem('auth.session.email');
      Alert.alert("Info", "Sesi berhasil dibersihkan secara paksa.");
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title" style={styles.title}>Selamat Datang!</ThemedText>
      <ThemedText style={styles.subtitle}>Pilih menu di bawah untuk melanjutkan.</ThemedText>

      {/* Tombol ke Login */}
      <Pressable 
        style={({ pressed }) => [
          styles.buttonPrimary, 
          { opacity: pressed ? 0.8 : 1 }
        ]} 
        onPress={() => router.push('/auth/login')}
      >
        <ThemedText type="defaultSemiBold" style={{ color: '#fff' }}>Login</ThemedText>
      </Pressable>

      {/* Tombol ke Register */}
      <Pressable 
        style={({ pressed }) => [
          styles.buttonSecondary, 
          { opacity: pressed ? 0.8 : 1 }
        ]} 
        onPress={() => router.push('/auth/register')}
      >
        <ThemedText type="defaultSemiBold" style={{ color: '#16a34a' }}>Daftar Akun Baru</ThemedText>
      </Pressable>

      {/* TOMBOL LOGOUT / RESET (Sangat berguna buat debugging) */}
      <Pressable 
        style={({ pressed }) => [
          styles.buttonLogout, 
          { opacity: pressed ? 0.7 : 1 }
        ]} 
        onPress={handleLogout}
      >
        <ThemedText style={styles.logoutText}>Hapus Sesi (Reset)</ThemedText>
      </Pressable>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    justifyContent: 'center', 
    padding: 24, 
    gap: 16,
    backgroundColor: '#151718', // Tema gelap solid
  },
  title: { 
    textAlign: 'center', 
    fontSize: 28,
    marginBottom: 4 
  },
  subtitle: { 
    textAlign: 'center', 
    marginBottom: 40, 
    opacity: 0.7 
  },
  buttonPrimary: { 
    backgroundColor: '#16a34a', 
    padding: 18, 
    borderRadius: 14, 
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5, 
  },
  buttonSecondary: { 
    borderWidth: 2, 
    borderColor: '#16a34a', 
    padding: 18, 
    borderRadius: 14, 
    alignItems: 'center',
  },
  buttonLogout: {
    marginTop: 30,
    padding: 10,
    alignItems: 'center',
  },
  logoutText: {
    color: '#ef4444', 
    fontSize: 14,
    textDecorationLine: 'underline',
    opacity: 0.8
  }
});