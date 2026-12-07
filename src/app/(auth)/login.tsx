import { useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, View, type TextInputInstance } from 'react-native';

import { AppText } from '@/components/app-text';
import { AuthLayout } from '@/components/auth-layout';
import { AuthLink } from '@/components/auth-link';
import { Button } from '@/components/button';
import { Input } from '@/components/input';
import { Notice } from '@/components/notice';
import { OAuthButtons } from '@/components/oauth-buttons';
import { spacing } from '@/constants/theme';
import { auth } from '@/lib/auth';
import { getErrorMessage } from '@/lib/errors';
import { isValidEmail } from '@/lib/validation';

export default function LoginScreen() {
  // Après une inscription réussie, l'écran reçoit ?registered=1&email=… (voir register.tsx).
  const params = useLocalSearchParams<{ registered?: string; email?: string }>();
  const [email, setEmail] = useState(params.email ?? '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const passwordRef = useRef<TextInputInstance>(null);

  async function handleLogin() {
    if (loading) return;
    if (!isValidEmail(email)) {
      setError('Saisis une adresse email valide');
      return;
    }
    if (!password) {
      setError('Saisis ton mot de passe');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      // En cas de succès, la session change et Stack.Protected ouvre l'app : pas de navigation ici.
      await auth.login(email.trim(), password);
    } catch (e) {
      setError(getErrorMessage(e, 'Une erreur est survenue lors de la connexion'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout title="Content de te revoir" subtitle="Connecte-toi pour retrouver tes flux">
      {params.registered === '1' && !error ? (
        <Notice tone="success" message="Compte créé. Connecte-toi avec ton email et ton mot de passe." />
      ) : null}

      <Input
        label="Email"
        value={email}
        onChangeText={setEmail}
        placeholder="ton@email.com"
        keyboardType="email-address"
        autoComplete="email"
        textContentType="username"
        returnKeyType="next"
        editable={!loading}
        onSubmitEditing={() => passwordRef.current?.focus()}
      />
      <View>
        <Input
          inputRef={passwordRef}
          label="Mot de passe"
          value={password}
          onChangeText={setPassword}
          placeholder="••••••••"
          secureTextEntry
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="go"
          editable={!loading}
          onSubmitEditing={handleLogin}
        />
        <View style={styles.forgot}>
          <AuthLink href="/forgot-password">Mot de passe oublié ?</AuthLink>
        </View>
      </View>

      {error ? <Notice message={error} /> : null}

      <Button title="Se connecter" loading={loading} onPress={handleLogin} />

      <OAuthButtons disabled={loading} onError={setError} />

      <AppText variant="small" color="textMuted" style={styles.footer}>
        Pas encore de compte ? <AuthLink href="/register" replace>Créer un compte</AuthLink>
      </AppText>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  forgot: {
    alignItems: 'flex-end',
    marginTop: spacing.sm,
  },
  footer: {
    textAlign: 'center',
  },
});
