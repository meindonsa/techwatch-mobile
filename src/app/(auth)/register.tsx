import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, View, type TextInputInstance } from 'react-native';

import { AppText } from '@/components/app-text';
import { AuthLayout } from '@/components/auth-layout';
import { AuthLink } from '@/components/auth-link';
import { Button } from '@/components/button';
import { Input } from '@/components/input';
import { Notice } from '@/components/notice';
import { OAuthButtons } from '@/components/oauth-buttons';
import { PasswordStrength } from '@/components/password-strength';
import { auth } from '@/lib/auth';
import { getErrorMessage } from '@/lib/errors';
import { getPasswordStrength, PASSWORD_RULES_MESSAGE } from '@/lib/password';
import { isValidEmail } from '@/lib/validation';

export default function RegisterScreen() {
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const nameRef = useRef<TextInputInstance>(null);
  const passwordRef = useRef<TextInputInstance>(null);

  async function handleRegister() {
    if (loading) return;
    if (!isValidEmail(email)) {
      setError('Saisis une adresse email valide');
      return;
    }
    if (!fullName.trim()) {
      setError('Saisis ton nom complet');
      return;
    }
    if (!getPasswordStrength(password).isValid) {
      setError(PASSWORD_RULES_MESSAGE);
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await auth.register(email.trim(), fullName.trim(), password);
      // Comme sur la webapp, le compte créé passe par l'écran de connexion (email déjà rempli).
      router.replace({ pathname: '/login', params: { registered: '1', email: email.trim() } });
    } catch (e) {
      setError(getErrorMessage(e, "Une erreur est survenue lors de l'inscription"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout title="Créer un compte" subtitle="Commence à suivre tes sites préférés">
      <Input
        label="Email"
        value={email}
        onChangeText={setEmail}
        placeholder="ton@email.com"
        keyboardType="email-address"
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="next"
        editable={!loading}
        onSubmitEditing={() => nameRef.current?.focus()}
      />
      <Input
        inputRef={nameRef}
        label="Nom complet"
        value={fullName}
        onChangeText={setFullName}
        placeholder="Prénom Nom"
        autoCapitalize="words"
        autoComplete="name"
        textContentType="name"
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
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="go"
          editable={!loading}
          onSubmitEditing={handleRegister}
        />
        <PasswordStrength password={password} />
      </View>

      {error ? <Notice message={error} /> : null}

      <Button title="S'inscrire" loading={loading} onPress={handleRegister} />

      <OAuthButtons disabled={loading} onError={setError} />

      <AppText variant="small" color="textMuted" style={styles.footer}>
        Déjà inscrit ? <AuthLink href="/login" replace>Se connecter</AuthLink>
      </AppText>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  footer: {
    textAlign: 'center',
  },
});
