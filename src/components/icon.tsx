import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

import { colors, type ColorName } from '@/constants/theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];

export type IconProps = {
  name: IconName;
  size?: number;
  color?: ColorName;
};

/** Icône décorative (Ionicons) : le sens est porté par le libellé du bouton ou de l'onglet. */
export function Icon({ name, size = 20, color = 'text' }: IconProps) {
  return <Ionicons name={name} size={size} color={colors[color]} accessibilityElementsHidden importantForAccessibility="no" />;
}
