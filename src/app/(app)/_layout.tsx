import { Stack } from 'expo-router';

import { colors } from '@/constants/theme';

export const unstable_settings = { anchor: '(tabs)' };

export default function AppLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="article/[id]" />
      <Stack.Screen name="source/[id]" />
      <Stack.Screen name="add-source" options={{ presentation: 'modal' }} />
    </Stack>
  );
}
