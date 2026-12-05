import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, View, type TextInputInstance } from 'react-native';

import { AppText } from '@/components/app-text';
import { AuthLayout } from '@/components/auth-layout';
import { AuthLink } from '@/components/auth-link';
import { Button } from '@/components/button';
import { Input } from '@/components/input';
import { Notice } from '@/components/notice';
import { PasswordStrength } from '@/components/password-strength';
import { auth } from '@/lib/auth';
import { getErrorMessage } from '@/lib/errors';
import { getPasswordStrength, PASSWORD_MIN_LENGTH } from '@/lib/password';
import { extractResetToken } from '@/lib/validation';

export default function ResetPasswordScreen() {
  // Lien profond (techwatchmobile://reset-password?token=…) : le token arrive en paramètre.
  const params = useLocalSearchParams<{ token?: string }>();
  const tokenFromLink = typeof params.token === 'string' ? params.token : '';

  // Sinon, le lien de l'email ouvre le navigateur : on colle ici le lien ou le code reçu.
  const [pastedToken, setPastedToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const passwordRef = useRef<TextInputInstance>(null);
  const confirmationRef = useRef<TextInputInstance>(null);

  const token = tokenFromLink || extractResetToken(pastedToken);

  async function handleSubmit() {
    if (loading) return;
    if (!token) {
      setError("Colle le lien reçu par email pour continuer");
      return;
    }
    if (password.length < PASSWORD_MIN_LENGTH) {
      setError(`Le mot de passe doit contenir au moins ${PASSWORD_MIN_LENGTH} caractères`);
      return;
    }
    if (!getPasswordStrength(password).isValid) {
      setError(
        'Le mot de passe doit contenir au moins : 1 majuscule, 1 minuscule, 1 chiffre, 1 caractère spécial',
      );
      return;
    }
    if (password !== confirmation) {
      setError('Les deux mots de passe ne correspondent pas');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await auth.resetPassword(token, password);
      setDone(true);
    } catch (e) {
      setError(
        getErrorMessage(e, 'Impossible de mettre à jour ton mot de passe. Le lien a peut-être expiré.'),
      );
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <AuthLayout
        title="Mot de passe mis à jour"
        subtitle="Tu peux maintenant te connecter avec ton nouveau mot de passe.">
        <Button title="Se connecter" onPress={() => router.replace('/login')} />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Nouveau mot de passe"
      subtitle={`Choisis un mot de passe d'au moins ${PASSWORD_MIN_LENGTH} caractères`}>
      {tokenFromLink ? null : (
        <Input
          label="Lien reçu par email"
          value={pastedToken}
          onChangeText={setPastedToken}
          placeholder="Colle le lien ou le code ici"
          multiline={false}
          returnKeyType="next"
          editable={!loading}
          onSubmitEditing={() => passwordRef.current?.focus()}
        />
      )}

      <View>
        <Input
          inputRef={passwordRef}
          label="Nouveau mot de passe"
          value={password}
          onChangeText={setPassword}
          placeholder="••••••••"
          secureTextEntry
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="next"
          editable={!loading}
          onSubmitEditing={() => confirmationRef.current?.focus()}
        />
        <PasswordStrength password={password} />
      </View>
      <Input
        inputRef={confirmationRef}
        label="Confirmer le mot de passe"
        value={confirmation}
        onChangeText={setConfirmation}
        placeholder="••••••••"
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="go"
        editable={!loading}
        onSubmitEditing={handleSubmit}
      />

      {error ? <Notice message={error} /> : null}

      <Button title="Mettre à jour" loading={loading} onPress={handleSubmit} />

      <AppText variant="small" color="textMuted" style={styles.centered}>
        Lien expiré ? <AuthLink href="/forgot-password" replace>Demander un nouveau lien</AuthLink>
      </AppText>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  centered: {
    textAlign: 'center',
  },
});
