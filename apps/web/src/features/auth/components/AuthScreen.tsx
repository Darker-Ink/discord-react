import { HeadingLevel } from 'discord-mana';
import type { ReactNode } from 'react';
import backgroundUrl from '@/features/auth/assets/background.svg?url';
import { Brand } from '@/shared/components/Brand';
import styles from './AuthScreen.module.css';

/** The artwork behind everything that's shown to people who aren't logged in. */
export const AuthScreen = ({ children }: { children: ReactNode }) => (
  <main className={styles.screen}>
    <img className={styles.background} src={backgroundUrl} alt="" />
    <Brand className={styles.brand} />

    <div className={styles.center}>
      <div className={styles.content}>
        <HeadingLevel forceLevel={1}>{children}</HeadingLevel>
      </div>
    </div>
  </main>
);
