import { useCallback, type ReactElement } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { ArticleItem, ArticleItemSkeleton } from '@/components/article-item';
import { Button } from '@/components/button';
import { colors, spacing } from '@/constants/theme';
import type { PagedList } from '@/hooks/use-paged-list';
import type { Article } from '@/lib/api/types';

export type ArticleListProps = {
  list: PagedList<Article>;
  onOpen: (article: Article) => void;
  header?: ReactElement | null;
  footer?: ReactElement | null;
  /** Défilement infini (onglet Articles) ; sinon la liste est limitée à la première page. */
  infinite?: boolean;
  emptyText?: string;
};

const SKELETON_COUNT = 6;

/** Liste d'articles : chargement (squelettes), erreur, vide, pull-to-refresh et pagination. */
export function ArticleList({
  list,
  onOpen,
  header = null,
  footer = null,
  infinite = false,
  emptyText = 'Aucun article trouvé.',
}: ArticleListProps) {
  const { items, loading, refreshing, loadingMore, error, errorKind, loadMore, refresh, retry } = list;

  const renderItem = useCallback(
    ({ item }: { item: Article }) => <ArticleItem article={item} onPress={() => onOpen(item)} />,
    [onOpen],
  );

  let placeholder: ReactElement | null = null;
  if (loading && items.length === 0) {
    placeholder = (
      <View accessibilityLabel="Chargement des articles" accessibilityLiveRegion="polite">
        {Array.from({ length: SKELETON_COUNT }, (_, i) => (
          <ArticleItemSkeleton key={i} />
        ))}
      </View>
    );
  } else if (error && items.length === 0) {
    placeholder = (
      <View style={styles.state}>
        <AppText color="danger" style={styles.center} accessibilityRole="alert">
          {error}
        </AppText>
        <Button title="Réessayer" variant="secondary" fullWidth={false} onPress={retry} />
      </View>
    );
  } else if (!loading && items.length === 0) {
    placeholder = (
      <View style={styles.state}>
        <AppText color="textMuted" style={styles.center}>
          {emptyText}
        </AppText>
      </View>
    );
  }

  let bottom: ReactElement | null = footer;
  if (infinite && loadingMore) {
    bottom = (
      <View style={styles.state}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  } else if (infinite && errorKind === 'more' && error) {
    bottom = (
      <View style={styles.state}>
        <AppText variant="small" color="danger" style={styles.center}>
          {error}
        </AppText>
        <Button title="Réessayer" variant="secondary" fullWidth={false} onPress={retry} />
      </View>
    );
  }

  return (
    <FlatList
      data={items}
      keyExtractor={(item) => String(item.id)}
      renderItem={renderItem}
      ListHeaderComponent={header ?? undefined}
      ListEmptyComponent={placeholder ?? undefined}
      ListFooterComponent={bottom ?? undefined}
      onEndReached={infinite ? loadMore : undefined}
      onEndReachedThreshold={0.5}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={refresh}
          tintColor={colors.accent}
          colors={[colors.accent]}
          progressBackgroundColor={colors.surface}
        />
      }
      contentContainerStyle={styles.content}
    />
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingBottom: spacing.xl,
  },
  state: {
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
  },
  center: {
    textAlign: 'center',
  },
});
