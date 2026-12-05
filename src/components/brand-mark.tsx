import { StyleSheet, View } from 'react-native';

import { colors, radius } from '@/constants/theme';

/**
 * Logo de TechWatch : le symbole RSS (un point et deux arcs) sur un carré orange.
 * Dessiné avec des `View` (arcs = quarts de cercle bordés), sans bibliothèque SVG.
 */
export function BrandMark({ size = 24 }: { size?: number }) {
  const glyph = size * 0.55;
  const stroke = Math.max(2, Math.round(size * 0.09));
  const dot = stroke * 1.7;
  // Rayons des deux arcs, centrés sur le coin bas-gauche du glyphe.
  const arcs = [glyph * 0.52, glyph * 0.98];

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.tile, { width: size, height: size, borderRadius: size * 0.27 }]}>
      <View style={{ width: glyph, height: glyph, overflow: 'hidden' }}>
        {arcs.map((r) => (
          <View
            key={r}
            style={{
              position: 'absolute',
              left: -r,
              top: glyph - r,
              width: r * 2,
              height: r * 2,
              borderRadius: r,
              borderTopWidth: stroke,
              borderRightWidth: stroke,
              borderColor: colors.onAccent,
            }}
          />
        ))}
        <View
          style={{
            position: 'absolute',
            left: 0,
            bottom: 0,
            width: dot,
            height: dot,
            borderRadius: radius.pill,
            backgroundColor: colors.onAccent,
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
