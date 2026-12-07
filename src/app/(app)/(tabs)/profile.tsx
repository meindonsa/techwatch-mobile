import { useEffect, useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { LinkedAccounts } from '@/components/linked-accounts';
import { PasswordForm } from '@/components/password-form';
import { ProfileName } from '@/components/profile-name';
import { colors, radius, spacing } from '@/constants/theme';
import { useOAuthAccounts } from '@/hooks/use-oauth-accounts';
import { useSession } from '@/hooks/use-session';
import { auth } from '@/lib/auth';
import { getErrorMessage } from '@/lib/errors';

function Section({ title, danger = false, children }: { title: string; danger?: boolean; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <AppText variant="label" accessibilityRole="header">
        {title}
      </AppText>
      <View style={[styles.card, danger && styles.danger]}>{children}</View>
    </View>
  );
}

/** Profil : nom, mot de passe, déconnexion et suppression du compte (comme la page profil de la webapp). */
export default function ProfileScreen() {
  const { user } = useSession();
  const username = user?.username ?? '';

  // Le nom a pu changer depuis un autre appareil : on recharge le profil à l'ouverture.
  useEffect(() => {
    auth.refreshProfile().catch((error) => console.warn('[profile] rechargement impossible', error));
  }, []);

  // `hasPassword` : un compte créé via Google/GitHub n'a pas de mot de passe à changer.
  const oauth = useOAuthAccounts(username);
  const hasPassword = oauth.data?.hasPassword !== false;

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  async function logout() {
    if (loggingOut) return;
    setLoggingOut(true);
    // Quand la session est vidée, l'écran se ferme tout seul : pas de navigation ici.
    await auth.logout();
    setLoggingOut(false);
  }

  async function deleteAccount() {
    if (deleting) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await auth.deleteAccount();
    } catch (e) {
      setDeleteError(getErrorMessage(e, 'Erreur lors de la suppression du compte.'));
      setDeleting(false);
    }
  }

  const initials = username.substring(0, 2).toUpperCase() || '??';
  const memberSince = user?.created_at ? new Date(user.created_at).getFullYear() : null;

  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets>
        <View style={styles.header}>
          <View style={styles.avatar}>
            <AppText variant="heading" color="onAccent">
              {initials}
            </AppText>
          </View>
          <View style={styles.identity}>
            <AppText variant="title" numberOfLines={1} accessibilityRole="header">
              {username}
            </AppText>
            {memberSince ? (
              <AppText variant="small" color="textMuted">
                Membre depuis {memberSince}
              </AppText>
            ) : null}
          </View>
        </View>

        <ProfileName fullName={user?.full_name ?? ''} />

        <Section title="Mot de passe">
          {hasPassword ? (
            <PasswordForm />
          ) : (
            <AppText variant="small" color="textMuted">
              Ton compte utilise Google ou GitHub et n'a pas de mot de passe. Pour en définir un, déconnecte-toi puis
              utilise « Mot de passe oublié » sur la page de connexion.
            </AppText>
          )}
        </Section>

        <Section title="Comptes connectés">
          <LinkedAccounts username={username} />
        </Section>

        <Section title="Session">
          <View style={styles.sessionText}>
            <AppText variant="label">Déconnexion</AppText>
            <AppText variant="small" color="textMuted">
              Termine ta session sur cet appareil
            </AppText>
          </View>
          <Button title="Se déconnecter" variant="secondary" loading={loggingOut} onPress={logout} />
        </Section>

        <Section title="Zone sensible" danger>
          <View style={styles.sessionText}>
            <AppText variant="label">Supprimer mon compte</AppText>
            <AppText variant="small" color="textMuted">
              Cette action est définitive : tes sources, articles lus et session seront supprimés. Impossible à
              annuler.
            </AppText>
          </View>
          <Button
            title="Supprimer mon compte"
            variant="danger"
            onPress={() => {
              setDeleteError(null);
              setConfirmDelete(true);
            }}
          />
        </Section>
      </ScrollView>

      <ConfirmDialog
        visible={confirmDelete}
        title="Supprimer ton compte ?"
        message={
          'Êtes-vous sûr de vouloir supprimer votre compte ? Cette action est irréversible.' +
          (deleteError ? `\n\n${deleteError}` : '')
        }
        confirmLabel="Supprimer"
        destructive
        loading={deleting}
        onConfirm={deleteAccount}
        onCancel={() => !deleting && setConfirmDelete(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { gap: spacing.lg, padding: spacing.md, paddingBottom: spacing.xxl },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
  },
  identity: { flex: 1 },
  section: { gap: spacing.sm },
  card: {
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  danger: { borderLeftWidth: 4, borderLeftColor: colors.danger },
  sessionText: { gap: spacing.xs },
});
