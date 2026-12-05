import { Stack } from 'expo-router';

import { colors } from '@/constants/theme';

// Sans cela, Expo Router ouvrirait le premier écran par ordre alphabétique (forgot-password).
export const unstable_settings = {
  anchor: 'login',
};

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
      <Stack.Screen name="forgot-password" />
      <Stack.Screen name="reset-password" />
    </Stack>
  );
}
