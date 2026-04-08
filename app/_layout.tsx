import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack
        screenOptions={{
          headerShown: false, // Menghilangkan header bawaan di semua halaman
          animation: 'slide_from_right', // Efek transisi biar halus
        }}
      >
        {/* 1. Halaman Welcome (Pintu Masuk Utama) */}
        <Stack.Screen name="index" />

        {/* 2. Halaman Login & Register */}
        {/* PENTING: Jangan pakai "/" di depan nama! */}
        <Stack.Screen name="auth/login" />
        <Stack.Screen name="auth/register" />

        {/* 3. Grup Halaman Utama (Tab Bar) */}
        <Stack.Screen 
          name="(tabs)" 
          options={{ 
            gestureEnabled: false // User gak bisa geser balik ke Login kalau udah di Tabs
          }} 
        />

        {/* 4. Halaman Modal (Jika ada) */}
        <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
      </Stack>
      
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}