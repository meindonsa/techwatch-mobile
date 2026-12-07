import { router } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ArticleList } from '@/components/article-list';
import { Button } from '@/components/button';
import { ScreenTitle } from '@/components/screen-title';
import { colors, spacing } from '@/constants/theme';
import { useArticles } from '@/hooks/use-articles';
import { useSession } from '@/hooks/use-session';
import type { Article } from '@/lib/api/types';

const HOME_SIZE = 5;

/** Accueil : les 5 derniers articles de toutes les sources. */
export default function HomeScreen() {
  const { user } = useSession();
  const username = user?.username ?? '';

  const list = useArticles({ username, size: HOME_SIZE });

  const openArticle = useCallback(
    (article: Article) => router.push({ pathname: '/article/[id]', params: { id: String(article.id) } }),
    [],
  );

  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      <ArticleList
        list={list}
        onOpen={openArticle}
        header={<ScreenTitle title="Derniers articles" subtitle="Les nouveautés de vos sources" />}
        footer={
          list.items.length > 0 ? (
            <Button
              title="Tout voir"
              variant="secondary"
              fullWidth={false}
              onPress={() => router.navigate('/articles')}
              style={styles.more}
            />
          ) : null
        }
        emptyText="Aucun article pour le moment. Ajoutez des sources pour voir leurs publications ici."
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  more: { alignSelf: 'center', marginTop: spacing.lg },
});
