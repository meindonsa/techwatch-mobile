import { router } from 'expo-router';
import { useState, type ReactElement } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { Icon } from '@/components/icon';
import { Skeleton } from '@/components/skeleton';
import { colors, hitTarget, radius, spacing } from '@/constants/theme';
import { useSession } from '@/hooks/use-session';
import { useSources, useUnsubscribe } from '@/hooks/use-sources';
import type { Feed } from '@/lib/api/types';
import { getErrorMessage } from '@/lib/errors';

/** Les sources suivies : ouvrir leurs articles, en ajouter, s'en désabonner. */
export default function SourcesScreen() {
  const { user } = useSession();
  const username = user?.username ?? '';
  const { sources, loading, error, refetch } = useSources(username);
  const unsubscribe = useUnsubscribe(username);

  const [pending, setPending] = useState<Feed | null>(null);
  const [unsubscribeError, setUnsubscribeError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  async function onRefresh() {
    setRefreshing(true);
    try {
      await refetch();
    } finally {
      setRefreshing(false);
    }
  }

  function ask(feed: Feed) {
    unsubscribe.reset();
    setUnsubscribeError(null);
    setPending(feed);
  }

  function cancel() {
    if (unsubscribe.isPending) return;
    setPending(null);
  }

  async function confirm() {
    if (!pending || unsubscribe.isPending) return;
    try {
      await unsubscribe.mutateAsync(pending.id);
      setPending(null);
    } catch (e) {
      setUnsubscribeError(getErrorMessage(e, 'Erreur lors du désabonnement'));
    }
  }

  let placeholder: ReactElement | undefined;
  if (loading && sources.length === 0) {
    placeholder = (
      <View accessibilityLabel="Chargement des sources">
        {Array.from({ length: 5 }, (_, i) => (
          <View key={i} style={styles.row}>
            <Skeleton width={8} height={8} radius={radius.pill} />
            <Skeleton height={18} style={styles.grow} />
          </View>
        ))}
      </View>
    );
  } else if (error && sources.length === 0) {
    placeholder = (
      <View style={styles.state}>
        <AppText color="danger" style={styles.center} accessibilityRole="alert">
          {error}
        </AppText>
        <Button title="Réessayer" variant="secondary" fullWidth={false} onPress={() => refetch()} />
      </View>
    );
  } else if (!loading) {
    placeholder = (
      <View style={styles.state}>
        <AppText color="textMuted" style={styles.center}>
          Tu ne suis aucune source pour le moment. Ajoute le site d'un blog ou d'un média pour voir ses articles ici.
        </AppText>
        <Button title="Ajouter une source" fullWidth={false} onPress={() => router.push('/add-source')} />
      </View>
    );
  }

  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      <View style={styles.header}>
        <AppText variant="title" accessibilityRole="header" style={styles.grow}>
          Sources
        </AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Ajouter une source"
          hitSlop={8}
          onPress={() => router.push('/add-source')}
          style={({ pressed }) => [styles.add, pressed && styles.pressed]}>
          <Icon name="add" size={24} color="accent" />
        </Pressable>
      </View>

      <FlatList
        data={sources}
        keyExtractor={(feed) => String(feed.id)}
        ListEmptyComponent={placeholder}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.accent}
            colors={[colors.accent]}
            progressBackgroundColor={colors.surface}
          />
        }
        contentContainerStyle={styles.content}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${item.name}, ${item.article_count || 0} articles`}
              onPress={() => router.push({ pathname: '/source/[id]', params: { id: String(item.id) } })}
              style={({ pressed }) => [styles.main, pressed && styles.pressed]}>
              <View style={styles.dot} />
              <View style={styles.grow}>
                <AppText variant="label" numberOfLines={1}>
                  {item.name}
                </AppText>
                <AppText variant="caption" color="textMuted" numberOfLines={1}>
                  {item.article_count || 0} articles
                </AppText>
              </View>
              <Icon name="chevron-forward" size={18} color="textMuted" />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Se désabonner de ${item.name}`}
              hitSlop={4}
              onPress={() => ask(item)}
              style={({ pressed }) => [styles.remove, pressed && styles.pressed]}>
              <Icon name="trash-outline" size={20} color="textMuted" />
            </Pressable>
          </View>
        )}
      />

      <ConfirmDialog
        visible={pending !== null}
        title="Se désabonner de cette source ?"
        message={
          `Tu ne recevras plus les articles de « ${pending?.name ?? ''} ». ` +
          'Pour la suivre à nouveau, il faudra la rajouter.' +
          (unsubscribeError ? `\n\n${unsubscribeError}` : '')
        }
        confirmLabel="Se désabonner"
        destructive
        loading={unsubscribe.isPending}
        onConfirm={confirm}
        onCancel={cancel}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  grow: { flex: 1 },
  add: {
    width: hitTarget,
    height: hitTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  content: { flexGrow: 1, paddingBottom: spacing.xl },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingLeft: spacing.md,
    paddingRight: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  main: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 64,
  },
  dot: { width: 8, height: 8, borderRadius: radius.pill, backgroundColor: colors.new },
  remove: { width: hitTarget, height: hitTarget, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.6 },
  state: { alignItems: 'center', gap: spacing.md, padding: spacing.lg },
  center: { textAlign: 'center' },
});
