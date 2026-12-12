import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ExpenseProvider } from '@/context/ExpenseContext';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ExpenseProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        </Stack>
      </ExpenseProvider>
    </SafeAreaProvider>
  );
}
