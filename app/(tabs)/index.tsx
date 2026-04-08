import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet } from 'react-native';
// Import auth dan db untuk akses Firestore
import { auth, db } from '@/src/config/firebase';
import { logout } from '@/src/service/auth';
import { doc, getDoc } from 'firebase/firestore';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

export default function HomeScreen() {
  const router = useRouter();
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Fungsi untuk ambil data dari Firestore
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const user = auth.currentUser;
        if (user) {
          // Ambil dokumen dari koleksi 'users' di Jakarta
          const docRef = doc(db, "user", user.uid);
          const docSnap = await getDoc(docRef);

          if (docSnap.exists()) {
            setUserData(docSnap.data());
          }
        }
      } catch (error) {
        console.error("Gagal ambil data profil:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  const handleLogout = async () => {
    try {
      console.log("Tombol Logout ditekan");
      await logout();
      console.log("Fungsi logout di service sukses");
      // Lempar balik ke index luar (Welcome Screen)
      router.replace('/'); 
    } catch (error) {
      console.error("Logout gagal:", error);
      Alert.alert("Error", "Gagal keluar dari aplikasi");
    }
  };

  // Tampilan loading biar gak kosong pas ambil data
  if (loading) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#059669" />
        <ThemedText style={{ marginTop: 10 }}>Memuat profil...</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.header}>
        {/* Menampilkan username dari Firestore, kalau gak ada pake fallback 'User' */}
        <ThemedText type="title" style={styles.title}>
          Halo, {userData?.username || 'User'}!
        </ThemedText>
        <ThemedText style={styles.subtitle}>
          {userData?.email}
        </ThemedText>
      </ThemedView>

      <ThemedView style={styles.content}>
        <ThemedView style={styles.card}>
          <ThemedText type="defaultSemiBold">Status Akun: Active</ThemedText>
          <ThemedText style={{ opacity: 0.7 }}>Role: {userData?.role || 'Member'}</ThemedText>
        </ThemedView>

        <Pressable 
          onPress={handleLogout} 
          style={({ pressed }) => [
            styles.logoutButton,
            { opacity: pressed ? 0.8 : 1 }
          ]}
        >
          <ThemedText style={styles.logoutText}>LOGOUT</ThemedText>
        </Pressable>
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: '#0f172a', // Samain tema gelapnya
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0f172a',
  },
  header: {
    marginTop: 60,
    marginBottom: 30,
    alignItems: 'flex-start',
  },
  title: {
    fontSize: 28,
    color: '#059669', // Warna hijau emerald biar seger
  },
  subtitle: {
    fontSize: 14,
    opacity: 0.6,
  },
  content: {
    flex: 1,
    gap: 20,
  },
  card: {
    backgroundColor: '#1e293b',
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  logoutButton: {
    backgroundColor: '#ef4444',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 'auto', // Taruh tombol di paling bawah
    marginBottom: 20,
  },
  logoutText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  }
});