import { Image } from 'expo-image';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors, fontSize, fonts, radius, spacing } from '@/constants/theme';
import { parseHtml, type Block, type Inline } from '@/lib/html';
import { openLink } from '@/lib/open-link';

/** Affiche le HTML d'un résumé d'article via la liste blanche de `parseHtml` (pas de WebView). */
export function HtmlContent({ html }: { html: string | null | undefined }) {
  const blocks = useMemo(() => parseHtml(html), [html]);
  if (blocks.length === 0) return null;
  return (
    <View style={styles.root}>
      <Blocks blocks={blocks} />
    </View>
  );
}

function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((block, index) => (
        <BlockView key={index} block={block} />
      ))}
    </>
  );
}

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case 'paragraph':
      return (
        <Text style={styles.paragraph}>
          <Inlines inlines={block.inlines} />
        </Text>
      );
    case 'heading':
      return (
        <Text accessibilityRole="header" style={[styles.heading, headingSizes[block.level]]}>
          <Inlines inlines={block.inlines} />
        </Text>
      );
    case 'quote':
      return (
        <View style={styles.quote}>
          <Blocks blocks={block.blocks} />
        </View>
      );
    case 'list':
      return (
        <View style={styles.list}>
          {block.items.map((item, index) => (
            <View key={index} style={styles.listItem}>
              <Text style={styles.bullet}>{block.ordered ? `${index + 1}.` : '•'}</Text>
              <View style={styles.listBody}>
                <Blocks blocks={item} />
              </View>
            </View>
          ))}
        </View>
      );
    case 'code':
      return (
        <ScrollView horizontal style={styles.codeBox} contentContainerStyle={styles.codeContent}>
          <Text style={styles.codeBlock} selectable>
            {block.text}
          </Text>
        </ScrollView>
      );
    case 'image':
      return <HtmlImage src={block.src} alt={block.alt} />;
    case 'rule':
      return <View style={styles.rule} />;
  }
}

function Inlines({ inlines }: { inlines: Inline[] }) {
  return (
    <>
      {inlines.map((inline, index) => {
        if (inline.type === 'break') return '\n';
        const { href } = inline;
        return (
          <Text
            key={index}
            onPress={href ? () => openLink(href) : undefined}
            accessibilityRole={href ? 'link' : undefined}
            style={[
              inline.bold && styles.bold,
              inline.italic && styles.italic,
              inline.underline && styles.underline,
              inline.code && styles.inlineCode,
              href ? styles.link : null,
            ]}>
            {inline.text}
          </Text>
        );
      })}
    </>
  );
}

function HtmlImage({ src, alt }: { src: string; alt: string }) {
  const [ratio, setRatio] = useState(16 / 9);
  return (
    <Image
      source={{ uri: src }}
      contentFit="contain"
      accessibilityLabel={alt || undefined}
      accessible={Boolean(alt)}
      onLoad={(event) => {
        const { width, height } = event.source;
        if (width > 0 && height > 0) setRatio(width / height);
      }}
      style={[styles.image, { aspectRatio: ratio }]}
    />
  );
}

const headingSizes = StyleSheet.create({
  1: { fontSize: fontSize.heading, lineHeight: 28 },
  2: { fontSize: fontSize.subheading, lineHeight: 24 },
  3: { fontSize: fontSize.body, lineHeight: 22 },
});

const styles = StyleSheet.create({
  root: {
    gap: spacing.md,
  },
  paragraph: {
    fontFamily: fonts.sans,
    fontSize: fontSize.body,
    lineHeight: 26,
    color: colors.textBody,
  },
  heading: {
    fontFamily: fonts.serif,
    color: colors.text,
    marginTop: spacing.sm,
  },
  bold: { fontFamily: fonts.sansSemiBold, color: colors.text },
  italic: { fontStyle: 'italic' },
  underline: { textDecorationLine: 'underline' },
  link: { color: colors.accent, textDecorationLine: 'underline' },
  inlineCode: {
    fontFamily: 'monospace',
    fontSize: fontSize.small,
    backgroundColor: colors.surface,
  },
  quote: {
    gap: spacing.sm,
    paddingLeft: spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: colors.accent,
  },
  list: {
    gap: spacing.sm,
  },
  listItem: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  bullet: {
    fontFamily: fonts.sans,
    fontSize: fontSize.body,
    lineHeight: 26,
    color: colors.textMuted,
    minWidth: 20,
  },
  listBody: {
    flex: 1,
    gap: spacing.xs,
  },
  codeBox: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  codeContent: {
    padding: spacing.md,
  },
  codeBlock: {
    fontFamily: 'monospace',
    fontSize: fontSize.small,
    lineHeight: 20,
    color: colors.textBody,
  },
  image: {
    width: '100%',
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  rule: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
  },
});
