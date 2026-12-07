import { Stack } from 'expo-router';

import { colors } from '@/constants/theme';
import { useRealtime } from '@/hooks/use-realtime';
import { useSession } from '@/hooks/use-session';

export const unstable_settings = { anchor: '(tabs)' };

export default function AppLayout() {
  const { user } = useSession();
  useRealtime(user?.username ?? '');

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="article/[id]" />
      <Stack.Screen name="source/[id]" />
      <Stack.Screen name="add-source" options={{ presentation: 'modal' }} />
    </Stack>
  );
}
