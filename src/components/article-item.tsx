import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Skeleton } from '@/components/skeleton';
import { colors, radius, spacing } from '@/constants/theme';
import type { Article } from '@/lib/api/types';
import { formatRelativeDate, stripHtml } from '@/lib/format';

const THUMBNAIL_SIZE = 84;

export type ArticleItemProps = {
  article: Article;
  onPress?: () => void;
};

/** Ligne de la liste d'articles : une liste fluide séparée par des filets fins, comme la webapp. */
export function ArticleItem({ article, onPress }: ArticleItemProps) {
  const summary = stripHtml(article.summary);
  const meta = [article.source_name, formatRelativeDate(article.pub_date ?? article.fetched_at)]
    .filter(Boolean)
    .join(' · ');

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${article.title}. ${meta}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={styles.content}>
        {meta ? (
          <AppText variant="caption" color="accent" numberOfLines={1}>
            {meta}
          </AppText>
        ) : null}
        <AppText variant="subheading" numberOfLines={3} style={styles.title}>
          {article.title}
        </AppText>
        {summary ? (
          <AppText variant="small" color="textMuted" numberOfLines={2}>
            {summary}
          </AppText>
        ) : null}
      </View>
      {article.image ? (
        <Image
          source={{ uri: article.image }}
          contentFit="cover"
          transition={150}
          accessible={false}
          style={styles.thumbnail}
        />
      ) : null}
    </Pressable>
  );
}

/** Version « chargement » de `ArticleItem`. */
export function ArticleItemSkeleton() {
  return (
    <View style={styles.row}>
      <View style={styles.content}>
        <Skeleton width={120} height={12} />
        <Skeleton height={18} style={styles.title} />
        <Skeleton width="70%" height={18} style={styles.skeletonGap} />
        <Skeleton height={14} style={styles.skeletonGap} />
      </View>
      <Skeleton width={THUMBNAIL_SIZE} height={THUMBNAIL_SIZE} radius={radius.md} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  pressed: {
    backgroundColor: colors.surface,
  },
  content: {
    flex: 1,
    gap: spacing.xs,
  },
  title: {
    marginTop: spacing.xs,
  },
  skeletonGap: {
    marginTop: spacing.xs,
  },
  thumbnail: {
    width: THUMBNAIL_SIZE,
    height: THUMBNAIL_SIZE,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
});
