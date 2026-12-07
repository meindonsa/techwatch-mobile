/**
 * Tokens de design de TechWatch (thème sombre uniquement).
 * Mêmes valeurs que CONTEXT/UI.md de la webapp : fond « encre », accent orange (icône RSS).
 * Tous les styles de l'app passent par ces constantes, sans bibliothèque de style.
 */

export const colors = {
  bg: '#12151C',
  surface: '#1A1E27',
  border: '#262B36',
  text: '#E8EAF0',
  textMuted: '#8B93A7',
  /** Texte courant des articles (un cran plus doux que `text`). */
  textBody: '#C9CEDA',
  accent: '#FF7A33',
  onAccent: '#12151C',
  new: '#5FD98A',
  danger: '#F0554D',
  overlay: 'rgba(8, 10, 14, 0.72)',
} as const;

export type ColorName = keyof typeof colors;

/** Noms des polices chargées dans `src/app/_layout.tsx` (@expo-google-fonts). */
export const fonts = {
  serif: 'Fraunces_600SemiBold',
  serifRegular: 'Fraunces_400Regular',
  sans: 'Inter_400Regular',
  sansMedium: 'Inter_500Medium',
  sansSemiBold: 'Inter_600SemiBold',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radius = {
  sm: 6,
  md: 10,
  lg: 16,
  pill: 999,
} as const;

export const fontSize = {
  caption: 12,
  small: 14,
  body: 16,
  subheading: 18,
  heading: 22,
  title: 32,
} as const;

/** Taille minimale d'une zone tactile (recommandation iOS/Android). */
export const hitTarget = 44;
