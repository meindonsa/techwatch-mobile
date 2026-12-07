import {
  Fraunces_400Regular,
  Fraunces_600SemiBold,
  useFonts as useFrauncesFonts,
} from '@expo-google-fonts/fraunces';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import Constants from 'expo-constants';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import type { ErrorBoundaryProps } from 'expo-router';

import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { colors, spacing } from '@/constants/theme';
import { useSession } from '@/hooks/use-session';
import { CACHE_MAX_AGE_MS, queryClient, shouldPersistQuery } from '@/lib/query-client';
import { queryPersister } from '@/lib/query-persister';
import { session } from '@/lib/session';

SplashScreen.preventAutoHideAsync();

/** Écran de secours quand un écran plante : un message simple et un bouton pour relancer l'écran. */
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  console.error('[app] erreur non gérée', error);
  return (
    <View style={errorStyles.screen} accessibilityRole="alert">
      <AppText variant="heading" style={errorStyles.center}>
        Quelque chose s'est mal passé
      </AppText>
      <AppText color="textMuted" style={errorStyles.center}>
        L'application a rencontré un problème inattendu. Tu peux réessayer ; si ça continue, ferme puis rouvre l'app.
      </AppText>
      <Button title="Réessayer" fullWidth={false} onPress={retry} />
    </View>
  );
}

const errorStyles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    backgroundColor: colors.bg,
  },
  center: { textAlign: 'center' },
});

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFrauncesFonts({
    Fraunces_400Regular,
    Fraunces_600SemiBold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });
  const { ready, isAuthenticated } = useSession();

  useEffect(() => {
    session.load();
  }, []);

  // Une erreur de police ne bloque pas l'app : on retombe sur la police système.
  const appReady = ready && (fontsLoaded || fontError);

  useEffect(() => {
    if (appReady) SplashScreen.hideAsync();
  }, [appReady]);

  if (!appReady) return null;

  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{
        persister: queryPersister,
        maxAge: CACHE_MAX_AGE_MS,
        // Une nouvelle version de l'app ne relit pas un cache écrit par l'ancienne.
        buster: Constants.expoConfig?.version ?? '0',
        dehydrateOptions: { shouldDehydrateQuery: shouldPersistQuery },
      }}>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
        <Stack.Protected guard={isAuthenticated}>
          <Stack.Screen name="(app)" />
        </Stack.Protected>
        <Stack.Protected guard={!isAuthenticated}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
      </Stack>
    </PersistQueryClientProvider>
  );
}
