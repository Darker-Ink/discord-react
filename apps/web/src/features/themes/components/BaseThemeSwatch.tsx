import type { BaseTheme } from '@discord/settings';
import { RAW_COLORS } from 'discord-mana';
import type { ReactNode } from 'react';
import { ThemeSwatch } from './ThemeSwatch';
import styles from './BaseThemeSwatches.module.css';

const COLORS: Record<BaseTheme, string> = {
  light: RAW_COLORS.WHITE,
  dark: RAW_COLORS.NEUTRAL_69,
  darker: RAW_COLORS.NEUTRAL_84,
  midnight: RAW_COLORS.BLACK,
};

interface BaseThemeSwatchProps {
  id?: string;
  theme: BaseTheme;
  name: string;
  selected: boolean;
  onSelect: () => void;
  children?: ReactNode;
}

export const BaseThemeSwatch = ({ id, theme, ...props }: BaseThemeSwatchProps) => (
  <ThemeSwatch {...props} id={id ?? theme} background={COLORS[theme]} className={styles.swatch} />
);
