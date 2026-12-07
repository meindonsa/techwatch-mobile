import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { Notice } from '@/components/notice';
import { colors, spacing } from '@/constants/theme';
import { oauthAccountsKey, useOAuthAccounts } from '@/hooks/use-oauth-accounts';
import type { OAuthProvider } from '@/lib/api/types';
import { usersApi } from '@/lib/api/users';
import { getErrorMessage } from '@/lib/errors';
import { openOAuthLink, OAUTH_PROVIDERS } from '@/lib/oauth';
import { getOAuthLinkErrorMessage } from '@/lib/oauth-errors';

const ICONS = { google: 'logo-google', github: 'logo-github' } as const;

/** Comptes Google / GitHub liés : lier, dissocier (refusé s'il n'y a plus d'autre moyen de se connecter). */
export function LinkedAccounts({ username }: { username: string }) {
  const queryClient = useQueryClient();
  const { data, isPending, isError, refetch } = useOAuthAccounts(username);
  const [busy, setBusy] = useState<OAuthProvider | null>(null);
  const [message, setMessage] = useState<{ tone: 'error' | 'success'; text: string } | null>(null);

  const rows = (data?.providers ?? []).filter((p) => p.configured || p.linked);
  const linkedCount = rows.filter((p) => p.linked).length;
  const canUnlink = Boolean(data?.hasPassword) || linkedCount > 1;

  const refresh = () => queryClient.invalidateQueries({ queryKey: oauthAccountsKey(username) });

  async function link(provider: OAuthProvider) {
    if (busy) return;
    setBusy(provider);
    setMessage(null);
    try {
      const { url } = await usersApi.startOAuthLink(provider);
      const result = await openOAuthLink(url);
      if (result.status === 'linked') {
        setMessage({ tone: 'success', text: `${OAUTH_PROVIDERS[provider].label} est maintenant lié à ton compte.` });
        await refresh();
      } else if (result.status === 'error') {
        setMessage({ tone: 'error', text: getOAuthLinkErrorMessage(result.code) });
      }
    } catch (e) {
      setMessage({ tone: 'error', text: getErrorMessage(e, 'Impossible de démarrer la liaison.') });
    } finally {
      setBusy(null);
    }
  }

  async function unlink(provider: OAuthProvider) {
    if (busy) return;
    setBusy(provider);
    setMessage(null);
    try {
      await usersApi.unlinkOAuth(provider);
      setMessage({ tone: 'success', text: `${OAUTH_PROVIDERS[provider].label} a été dissocié de ton compte.` });
      await refresh();
    } catch (e) {
      setMessage({ tone: 'error', text: getErrorMessage(e, 'Impossible de dissocier ce compte.') });
    } finally {
      setBusy(null);
    }
  }

  if (isPending) {
    return (
      <AppText variant="small" color="textMuted">
        Chargement…
      </AppText>
    );
  }

  if (isError) {
    return (
      <View style={styles.box}>
        <AppText variant="small" color="danger">
          Impossible de charger tes comptes connectés pour le moment.
        </AppText>
        <Button title="Réessayer" variant="secondary" fullWidth={false} onPress={() => refetch()} />
      </View>
    );
  }

  if (rows.length === 0) {
    return (
      <AppText variant="small" color="textMuted">
        Aucun mode de connexion externe n'est disponible pour le moment.
      </AppText>
    );
  }

  return (
    <View style={styles.box}>
      {rows.map((row) => (
        <View key={row.provider} style={styles.row}>
          <Icon name={ICONS[row.provider]} size={24} />
          <View style={styles.info}>
            <AppText variant="label">{OAUTH_PROVIDERS[row.provider].label}</AppText>
            <AppText variant="caption" color="textMuted" numberOfLines={1}>
              {row.linked ? row.email || 'Compte lié' : 'Non lié'}
            </AppText>
          </View>
          {row.linked ? (
            <Button
              title="Dissocier"
              variant="secondary"
              fullWidth={false}
              loading={busy === row.provider}
              disabled={busy !== null || !canUnlink}
              accessibilityLabel={`Dissocier ${OAUTH_PROVIDERS[row.provider].label}`}
              onPress={() => unlink(row.provider)}
            />
          ) : (
            <Button
              title="Lier"
              variant="secondary"
              fullWidth={false}
              loading={busy === row.provider}
              disabled={busy !== null}
              accessibilityLabel={`Lier ${OAUTH_PROVIDERS[row.provider].label}`}
              onPress={() => link(row.provider)}
            />
          )}
        </View>
      ))}
      {linkedCount > 0 && !canUnlink ? (
        <AppText variant="small" color="textMuted">
          C'est ton seul moyen de connexion : définis un mot de passe ou lie un autre compte avant de le dissocier.
        </AppText>
      ) : null}
      {message ? <Notice tone={message.tone} message={message.text} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: spacing.md },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 4,
    paddingBottom: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  info: { flex: 1 },
});
