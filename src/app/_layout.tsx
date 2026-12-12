import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="auto" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: '#F8FAFC' },
          headerShadowVisible: false,
          headerTitleStyle: { fontWeight: '600', color: '#0F172A' },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Expenses' }} />
      </Stack>
    </>
  );
}
