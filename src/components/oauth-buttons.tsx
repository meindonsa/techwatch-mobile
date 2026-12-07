import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { colors, spacing } from '@/constants/theme';
import type { OAuthProvider } from '@/lib/api/types';
import { auth } from '@/lib/auth';
import { getErrorMessage } from '@/lib/errors';

export type OAuthButtonsProps = {
  /** Désactive les boutons pendant une connexion par mot de passe. */
  disabled?: boolean;
  onError: (message: string | null) => void;
};

/** « Continuer avec Google / GitHub » : sous le formulaire de connexion et d'inscription. */
export function OAuthButtons({ disabled = false, onError }: OAuthButtonsProps) {
  const [busy, setBusy] = useState<OAuthProvider | null>(null);

  async function start(provider: OAuthProvider) {
    if (busy) return;
    setBusy(provider);
    onError(null);
    try {
      // Succès : la session change et l'app s'ouvre toute seule. Annulation : rien à afficher.
      onError(await auth.loginWithOAuth(provider));
    } catch (e) {
      onError(getErrorMessage(e, 'Une erreur est survenue lors de la connexion'));
    } finally {
      setBusy(null);
    }
  }

  return (
    <View style={styles.box}>
      <View style={styles.divider}>
        <View style={styles.line} />
        <AppText variant="caption" color="textMuted">
          ou
        </AppText>
        <View style={styles.line} />
      </View>
      <Button
        title="Continuer avec Google"
        icon="logo-google"
        variant="secondary"
        loading={busy === 'google'}
        disabled={disabled || busy !== null}
        onPress={() => start('google')}
      />
      <Button
        title="Continuer avec GitHub"
        icon="logo-github"
        variant="secondary"
        loading={busy === 'github'}
        disabled={disabled || busy !== null}
        onPress={() => start('github')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: spacing.sm + 4 },
  divider: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  line: { flex: 1, height: StyleSheet.hairlineWidth, backgroundColor: colors.border },
});
