import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ArticleList } from '@/components/article-list';
import { Input } from '@/components/input';
import { ScreenTitle } from '@/components/screen-title';
import { colors, spacing } from '@/constants/theme';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { usePagedList } from '@/hooks/use-paged-list';
import { useSession } from '@/hooks/use-session';
import { articlesApi } from '@/lib/api/articles';
import type { Article } from '@/lib/api/types';

const PAGE_SIZE = 10;

/** Tous les articles : défilement infini et recherche (titre / contenu, côté API via `searchKey`). */
export default function ArticlesScreen() {
  const { user } = useSession();
  const username = user?.username ?? '';
  const [text, setText] = useState('');
  const search = useDebouncedValue(text.trim(), 350);

  const fetchPage = useCallback(
    (params: { index: number; size: number }, signal: AbortSignal) =>
      articlesApi.list({ ...params, ...(search ? { searchKey: search } : {}) }, signal),
    [search],
  );
  const list = usePagedList<Article>({
    cacheKey: `articles:${username}:list:${search}`,
    size: PAGE_SIZE,
    fetchPage,
  });

  const openArticle = useCallback(
    (article: Article) => router.push({ pathname: '/article/[id]', params: { id: String(article.id) } }),
    [],
  );

  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      <ScreenTitle title={search ? `Articles : ${search}` : 'Articles'} />
      <View style={styles.search}>
        <Input
          placeholder="Rechercher un article"
          accessibilityLabel="Rechercher un article"
          value={text}
          onChangeText={setText}
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
      </View>
      <ArticleList
        list={list}
        onOpen={openArticle}
        infinite
        emptyText={search ? `Aucun article ne correspond à « ${search} ».` : 'Aucun article trouvé.'}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  search: { paddingHorizontal: spacing.md, paddingBottom: spacing.sm },
});
