import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Input } from '@/components/input';
import { Notice } from '@/components/notice';
import { spacing } from '@/constants/theme';
import { auth } from '@/lib/auth';
import { getErrorMessage } from '@/lib/errors';

/** Nom complet : affichage, puis modification en place avec Valider / Annuler. */
export function ProfileName({ fullName }: { fullName: string }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(fullName);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ tone: 'error' | 'success'; text: string } | null>(null);

  function start() {
    setValue(fullName);
    setMessage(null);
    setEditing(true);
  }

  async function save() {
    if (saving) return;
    if (!value.trim()) {
      setMessage({ tone: 'error', text: 'Saisis ton nom' });
      return;
    }
    setSaving(true);
    setMessage(null);
    try {
      await auth.updateName(value.trim());
      setMessage({ tone: 'success', text: 'Nom mis à jour avec succès !' });
      setEditing(false);
    } catch (e) {
      setMessage({ tone: 'error', text: getErrorMessage(e, 'Une erreur est survenue.') });
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={styles.box}>
      {editing ? (
        <>
          <Input
            label="Nom complet"
            value={value}
            onChangeText={setValue}
            placeholder="Nom complet"
            autoCapitalize="words"
            autoComplete="name"
            textContentType="name"
            returnKeyType="done"
            editable={!saving}
            onSubmitEditing={save}
          />
          <View style={styles.actions}>
            <Button title="Annuler" variant="secondary" disabled={saving} onPress={() => setEditing(false)} style={styles.action} />
            <Button title="Valider" loading={saving} onPress={save} style={styles.action} />
          </View>
        </>
      ) : (
        <View style={styles.row}>
          <AppText color="textMuted" numberOfLines={1} style={styles.name}>
            {fullName || 'Nom non défini'}
          </AppText>
          <Button title="Modifier" variant="secondary" fullWidth={false} onPress={start} />
        </View>
      )}
      {message ? <Notice tone={message.tone} message={message.text} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  name: { flex: 1 },
  actions: { flexDirection: 'row', gap: spacing.sm },
  action: { flex: 1 },
});
