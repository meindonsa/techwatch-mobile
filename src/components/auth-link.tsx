import { Link } from 'expo-router';
import type { ComponentProps } from 'react';
import { StyleSheet } from 'react-native';

import { colors, fontSize, fonts } from '@/constants/theme';

/** Lien texte orange, utilisé entre les écrans d'authentification. */
export function AuthLink({ style, ...rest }: ComponentProps<typeof Link>) {
  return <Link style={[styles.link, style]} {...rest} />;
}

const styles = StyleSheet.create({
  link: {
    fontFamily: fonts.sansSemiBold,
    fontSize: fontSize.small,
    color: colors.accent,
  },
});
