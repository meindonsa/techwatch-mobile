import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { AuthLayout } from '@/components/auth-layout';
import { AuthLink } from '@/components/auth-link';
import { Button } from '@/components/button';
import { Input } from '@/components/input';
import { Notice } from '@/components/notice';
import { colors } from '@/constants/theme';
import { useCooldown } from '@/hooks/use-cooldown';
import { auth } from '@/lib/auth';
import { getErrorMessage } from '@/lib/errors';
import { isValidEmail } from '@/lib/validation';

/** Délai avant de pouvoir renvoyer un lien (évite l'envoi en rafale d'emails). */
const RESEND_DELAY_SECONDS = 60;

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const { remaining, start } = useCooldown();

  async function handleSubmit() {
    if (loading || remaining > 0) return;
    if (!isValidEmail(email)) {
      setError("Saisis l'adresse email de ton compte");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await auth.forgotPassword(email.trim());
      setSent(true);
      start(RESEND_DELAY_SECONDS);
    } catch (e) {
      setError(
        getErrorMessage(e, "Impossible d'envoyer le lien pour le moment. Réessaie dans un instant."),
      );
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <AuthLayout
        title="Vérifie ta boîte mail"
        subtitle={
          <>
            Si un compte existe pour <AppText variant="small" style={styles.email}>{email.trim()}</AppText>, un
            lien de réinitialisation vient de partir. Il est valable 1 heure.
          </>
        }>
        {error ? <Notice message={error} /> : null}

        <Button title="J'ai reçu le lien" onPress={() => router.push('/reset-password')} />
        <Button
          title={remaining > 0 ? `Renvoyer le lien (${remaining} s)` : 'Renvoyer le lien'}
          variant="secondary"
          loading={loading}
          disabled={remaining > 0}
          onPress={handleSubmit}
        />

        <View style={styles.links}>
          <AppText variant="small" color="textMuted" style={styles.centered}>
            Rien reçu ? Regarde dans tes spams, ou{' '}
            <AuthLink href="/forgot-password" replace onPress={() => setSent(false)}>
              utilise une autre adresse
            </AuthLink>
            .
          </AppText>
          <AuthLink href="/login" replace style={styles.centered}>
            Retour à la connexion
          </AuthLink>
        </View>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Mot de passe oublié ?"
      subtitle="Saisis ton email, on t'envoie un lien pour en choisir un nouveau">
      <Input
        label="Email"
        value={email}
        onChangeText={setEmail}
        placeholder="ton@email.com"
        keyboardType="email-address"
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="send"
        editable={!loading}
        onSubmitEditing={handleSubmit}
      />

      {error ? <Notice message={error} /> : null}

      <Button title="Envoyer le lien" loading={loading} onPress={handleSubmit} />

      <AppText variant="small" color="textMuted" style={styles.centered}>
        Tu t'en souviens ? <AuthLink href="/login" replace>Se connecter</AuthLink>
      </AppText>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  email: {
    color: colors.text,
  },
  links: {
    gap: 12,
  },
  centered: {
    textAlign: 'center',
  },
});
