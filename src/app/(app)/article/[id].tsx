import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { HtmlContent } from '@/components/html-content';
import { Skeleton } from '@/components/skeleton';
import { colors, fonts, hitTarget, radius, spacing } from '@/constants/theme';
import { useArticle } from '@/hooks/use-article';
import { formatDateTime } from '@/lib/format';
import { openLink } from '@/lib/open-link';
import { safeUrl } from '@/lib/url';

function initials(name: string | undefined | null): string {
  const letters = (name ?? '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('');
  return letters || '?';
}

function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export default function ArticleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { article, loading, error, notFound, retry } = useArticle(id);
  const original = safeUrl(article?.link);
  const imageUrl = safeUrl(article?.image);

  return (
    <SafeAreaView style={styles.screen}>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel="Retour au fil"
        onPress={goBack}
        hitSlop={8}
        style={styles.back}>
        <AppText color="accent">← Retour au fil</AppText>
      </Pressable>

      <ScrollView contentContainerStyle={styles.content}>
        {article ? (
          <>
            <View style={styles.source}>
              <View style={styles.avatar}>
                <AppText variant="caption" color="accent">
                  {initials(article.source_name)}
                </AppText>
              </View>
              {article.source_name ? (
                <AppText variant="small" color="textMuted" numberOfLines={1} style={styles.sourceName}>
                  {article.source_name}
                </AppText>
              ) : null}
            </View>
            <AppText variant="title" accessibilityRole="header" style={styles.title}>
              {article.title}
            </AppText>
            <AppText variant="small" color="textMuted">
              Par {article.author || 'Auteur inconnu'} — {formatDateTime(article.pub_date ?? article.fetched_at)}
            </AppText>
            {imageUrl ? (
              <Image
                source={{ uri: imageUrl }}
                contentFit="cover"
                accessible={false}
                style={styles.image}
              />
            ) : null}
            {article.summary?.trim() ? (
              <HtmlContent html={article.summary} />
            ) : (
              <AppText color="textMuted">Aucun résumé disponible pour cet article.</AppText>
            )}
            {original ? (
              <Button
                title="Lire l'article original →"
                onPress={() => openLink(original)}
                style={styles.cta}
              />
            ) : null}
          </>
        ) : loading ? (
          <View style={styles.loading} accessibilityLabel="Chargement de l'article">
            <Skeleton width={160} height={14} />
            <Skeleton height={32} />
            <Skeleton width="70%" height={32} />
            <Skeleton height={180} radius={radius.md} />
            <Skeleton height={16} />
            <Skeleton height={16} />
          </View>
        ) : (
          <View style={styles.state}>
            <AppText color={notFound ? 'textMuted' : 'danger'} accessibilityRole="alert" style={styles.center}>
              {notFound ? 'Article non trouvé.' : error}
            </AppText>
            {!notFound ? <Button title="Réessayer" variant="secondary" fullWidth={false} onPress={retry} /> : null}
          </View>
        )}
        {article && error ? (
          <AppText variant="small" color="danger">
            {error}
          </AppText>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  back: {
    minHeight: hitTarget,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  content: {
    gap: spacing.md,
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  source: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  sourceName: { flexShrink: 1 },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: { fontFamily: fonts.serif },
  image: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  cta: { marginTop: spacing.md },
  loading: { gap: spacing.md },
  state: { alignItems: 'center', gap: spacing.md, padding: spacing.lg },
  center: { textAlign: 'center' },
});
