import { Slot } from 'expo-router';
import React from 'react';
import { Provider as PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '@/src/context/AuthProvider';
import { HabitProvider } from '@/src/context/HabitProvider';

export default function Layout() {
  return (
    <SafeAreaProvider>
      <PaperProvider>
        <AuthProvider>
          <HabitProvider>
            <Slot />
          </HabitProvider>
        </AuthProvider>
      </PaperProvider>
    </SafeAreaProvider>
  );
}
