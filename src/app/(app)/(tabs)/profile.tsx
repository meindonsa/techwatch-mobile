import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { colors, spacing } from '@/constants/theme';
import { useSession } from '@/hooks/use-session';
import { auth } from '@/lib/auth';

// Écran provisoire : le profil complet arrive en phase 5 (pour l'instant : utilisateur + déconnexion).
export default function ProfileScreen() {
  const { user } = useSession();

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.content}>
        <AppText variant="title">Tech-watch</AppText>
        <AppText color="textMuted" style={styles.subtitle}>
          Connecté en tant que {user?.full_name ?? user?.email}.
        </AppText>
        <Button title="Se déconnecter" variant="secondary" fullWidth={false} onPress={auth.logout} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.lg,
  },
  subtitle: {
    textAlign: 'center',
  },
});
