import { router, useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { ArticleList } from '@/components/article-list';
import { ScreenTitle } from '@/components/screen-title';
import { colors, hitTarget, spacing } from '@/constants/theme';
import { useArticles } from '@/hooks/use-articles';
import { useSession } from '@/hooks/use-session';
import { useSources } from '@/hooks/use-sources';
import type { Article } from '@/lib/api/types';

const PAGE_SIZE = 10;

function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/sources');
}

/** Articles d'une seule source (`/articles/:username/feed/:feedId`), en défilement infini. */
export default function SourceScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const feedId = Number(id);
  const { user } = useSession();
  const username = user?.username ?? '';
  const { sources } = useSources(username);
  const source = sources.find((feed) => feed.id === feedId);

  const list = useArticles({ username, size: PAGE_SIZE, feedId: Number.isInteger(feedId) ? feedId : undefined });

  const openArticle = useCallback(
    (article: Article) => router.push({ pathname: '/article/[id]', params: { id: String(article.id) } }),
    [],
  );

  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      <Pressable accessibilityRole="link" accessibilityLabel="Retour aux sources" onPress={goBack} hitSlop={8} style={styles.back}>
        <AppText color="accent">← Sources</AppText>
      </Pressable>
      <View style={styles.list}>
        <ArticleList
          list={list}
          onOpen={openArticle}
          infinite
          header={<ScreenTitle title={source?.name ?? 'Source'} subtitle={source ? `${source.article_count || 0} articles` : undefined} />}
          emptyText="Aucun article pour cette source pour le moment."
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  back: { minHeight: hitTarget, justifyContent: 'center', paddingHorizontal: spacing.md },
  list: { flex: 1 },
});
