import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View, type TextInputInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { Input } from '@/components/input';
import { Notice } from '@/components/notice';
import { colors, hitTarget, spacing } from '@/constants/theme';
import { useSession } from '@/hooks/use-session';
import { useAddSource } from '@/hooks/use-sources';
import { getErrorMessage } from '@/lib/errors';
import { isSourceUrl, normalizeSourceUrl } from '@/lib/validation';

/** Formulaire d'ajout d'une source (présenté en modale). L'API détecte le flux RSS/Atom du site. */
export default function AddSourceScreen() {
  const { user } = useSession();
  const addSource = useAddSource(user?.username ?? '');
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [error, setError] = useState<string | null>(null);
  const urlRef = useRef<TextInputInstance>(null);

  async function submit() {
    if (addSource.isPending) return;
    if (!name.trim()) {
      setError('Donne un nom à la source');
      return;
    }
    if (!isSourceUrl(url)) {
      setError('Adresse invalide : saisis par exemple https://blog.exemple.com');
      return;
    }
    setError(null);
    try {
      await addSource.mutateAsync({ name: name.trim(), url: normalizeSourceUrl(url) });
      close();
    } catch (e) {
      setError(getErrorMessage(e, 'Erreur lors de la création'));
    }
  }

  function close() {
    if (router.canGoBack()) router.back();
    else router.replace('/sources');
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <AppText variant="heading" accessibilityRole="header" style={styles.title}>
          Nouvelle source
        </AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Fermer"
          hitSlop={8}
          disabled={addSource.isPending}
          onPress={close}
          style={styles.close}>
          <Icon name="close" size={24} color="textMuted" />
        </Pressable>
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.title}>
        <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
          <AppText color="textMuted">
            Saisis l'adresse d'un site : l'application cherche son flux RSS ou Atom et récupère ses premiers articles.
          </AppText>
          <Input
            label="Nom de la source"
            value={name}
            onChangeText={setName}
            placeholder="Le blog de…"
            autoCapitalize="sentences"
            returnKeyType="next"
            editable={!addSource.isPending}
            onSubmitEditing={() => urlRef.current?.focus()}
          />
          <Input
            inputRef={urlRef}
            label="Adresse du site"
            value={url}
            onChangeText={setUrl}
            placeholder="https://blog.exemple.com"
            keyboardType="url"
            textContentType="URL"
            returnKeyType="go"
            editable={!addSource.isPending}
            onSubmitEditing={submit}
          />
          {error ? <Notice message={error} /> : null}
          <Button title="Ajouter la source" loading={addSource.isPending} onPress={submit} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    minHeight: hitTarget + spacing.sm,
  },
  title: { flex: 1 },
  close: { width: hitTarget, height: hitTarget, alignItems: 'center', justifyContent: 'center' },
  form: { gap: spacing.md, padding: spacing.md },
});
