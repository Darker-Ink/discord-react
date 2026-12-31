import clsx from 'clsx';
import { ThemeProvider, ThemeTypes } from 'discord-mana';
import type { ReactNode } from 'react';
import narrowLogoUrl from '@/features/auth/assets/discord-logo-narrow.svg?url';
import styles from './AuthBox.module.css';

interface AuthBoxProps {
  /** Has room for two columns. */
  isWide?: boolean;

  /** For content that brings its own. */
  withoutPadding?: boolean;

  children: ReactNode;
}

/** The box in the middle of the screen. It's always dark, like the artwork behind it. */
export const AuthBox = ({ isWide, withoutPadding, children }: AuthBoxProps) => (
  <ThemeProvider theme={ThemeTypes.DARK} disableAdaptiveTheme>
    {(themeClassName) => (
      <section className={clsx(themeClassName, styles.box, isWide && styles.wide, withoutPadding && styles.unpadded)}>
        <img className={styles.logo} src={narrowLogoUrl} alt="Discord" />
        {children}
      </section>
    )}
  </ThemeProvider>
);
