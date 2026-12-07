import { useRef, useState } from 'react';
import { StyleSheet, View, type TextInputInstance } from 'react-native';

import { Button } from '@/components/button';
import { Input } from '@/components/input';
import { Notice } from '@/components/notice';
import { PasswordStrength } from '@/components/password-strength';
import { spacing } from '@/constants/theme';
import { auth } from '@/lib/auth';
import { getErrorMessage } from '@/lib/errors';
import { getPasswordStrength, PASSWORD_MIN_LENGTH, PASSWORD_RULES_MESSAGE } from '@/lib/password';

/** Changement de mot de passe (mêmes règles et mêmes messages que la webapp). */
export function PasswordForm() {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ tone: 'error' | 'success'; text: string } | null>(null);
  const nextRef = useRef<TextInputInstance>(null);
  const confirmRef = useRef<TextInputInstance>(null);

  async function submit() {
    if (saving) return;
    const { checks, isValid } = getPasswordStrength(next);
    if (!current) return setMessage({ tone: 'error', text: 'Le mot de passe actuel est requis.' });
    if (!checks.length) {
      return setMessage({ tone: 'error', text: `Le nouveau mot de passe doit contenir au moins ${PASSWORD_MIN_LENGTH} caractères.` });
    }
    if (!isValid) return setMessage({ tone: 'error', text: PASSWORD_RULES_MESSAGE });
    if (next !== confirm) {
      return setMessage({ tone: 'error', text: 'Les mots de passe de confirmation ne correspondent pas.' });
    }

    setSaving(true);
    setMessage(null);
    try {
      await auth.updatePassword(current, next);
      setMessage({ tone: 'success', text: 'Mot de passe mis à jour avec succès !' });
      setCurrent('');
      setNext('');
      setConfirm('');
    } catch (e) {
      setMessage({ tone: 'error', text: getErrorMessage(e, 'Une erreur est survenue.') });
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={styles.form}>
      <Input
        label="Mot de passe actuel"
        value={current}
        onChangeText={setCurrent}
        placeholder="••••••••"
        secureTextEntry
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="next"
        editable={!saving}
        onSubmitEditing={() => nextRef.current?.focus()}
      />
      <View style={styles.form}>
        <Input
          inputRef={nextRef}
          label="Nouveau mot de passe"
          value={next}
          onChangeText={setNext}
          placeholder="12 caractères minimum"
          secureTextEntry
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="next"
          editable={!saving}
          onSubmitEditing={() => confirmRef.current?.focus()}
        />
        <PasswordStrength password={next} />
      </View>
      <Input
        inputRef={confirmRef}
        label="Confirmer le nouveau mot de passe"
        value={confirm}
        onChangeText={setConfirm}
        placeholder="••••••••"
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="go"
        editable={!saving}
        onSubmitEditing={submit}
      />
      {message ? <Notice tone={message.tone} message={message.text} /> : null}
      <Button title="Mettre à jour le mot de passe" loading={saving} onPress={submit} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.sm + 4 },
});
