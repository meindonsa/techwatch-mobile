import { StyleSheet, Text, type TextProps } from 'react-native';

import { colors, fontSize, fonts, type ColorName } from '@/constants/theme';

export type AppTextVariant = 'title' | 'heading' | 'subheading' | 'body' | 'small' | 'caption' | 'label';

export type AppTextProps = TextProps & {
  variant?: AppTextVariant;
  color?: ColorName;
};

/** Texte de l'app : titres en Fraunces (serif éditoriale), le reste en Inter. */
export function AppText({ variant = 'body', color = 'text', style, ...rest }: AppTextProps) {
  return <Text style={[styles[variant], { color: colors[color] }, style]} {...rest} />;
}

const styles = StyleSheet.create({
  title: {
    fontFamily: fonts.serif,
    fontSize: fontSize.title,
    lineHeight: 38,
  },
  heading: {
    fontFamily: fonts.serif,
    fontSize: fontSize.heading,
    lineHeight: 28,
  },
  subheading: {
    fontFamily: fonts.serif,
    fontSize: fontSize.subheading,
    lineHeight: 24,
  },
  body: {
    fontFamily: fonts.sans,
    fontSize: fontSize.body,
    lineHeight: 24,
  },
  small: {
    fontFamily: fonts.sans,
    fontSize: fontSize.small,
    lineHeight: 20,
  },
  caption: {
    fontFamily: fonts.sansMedium,
    fontSize: fontSize.caption,
    lineHeight: 16,
  },
  label: {
    fontFamily: fonts.sansSemiBold,
    fontSize: fontSize.body,
    lineHeight: 20,
  },
});
