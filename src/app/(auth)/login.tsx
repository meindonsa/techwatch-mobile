import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { colors, spacing } from '@/constants/theme';

// Écran provisoire : remplacé par le vrai formulaire de connexion en phase 2.
export default function LoginScreen() {
  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.content}>
        <AppText variant="title">Tech-watch</AppText>
        <AppText color="textMuted" style={styles.subtitle}>
          Connexion : à venir (phase 2).
        </AppText>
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
    padding: spacing.lg,
  },
  subtitle: {
    marginTop: spacing.sm,
  },
});
