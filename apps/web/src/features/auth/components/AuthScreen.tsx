import { HeadingLevel } from 'discord-mana';
import type { ReactNode } from 'react';
import backgroundUrl from '@/features/auth/assets/background.svg?url';
import { ServerButton } from '@/features/servers';
import { Brand } from '@/shared/components/Brand';
import styles from './AuthScreen.module.css';

/** The artwork behind everything that's shown to people who aren't logged in. */
interface AuthScreenProps {
  /** Where people type what they log in with. */
  hasServerButton?: boolean;

  children: ReactNode;
}

export const AuthScreen = ({ hasServerButton, children }: AuthScreenProps) => (
  <main className={styles.screen} data-has-server-button={hasServerButton || undefined}>
    <img className={styles.background} src={backgroundUrl} alt="" />
    <Brand className={styles.brand} />
    {hasServerButton && <ServerButton className={styles.server} />}

    <div className={styles.center}>
      <div className={styles.content}>
        <HeadingLevel forceLevel={1}>{children}</HeadingLevel>
      </div>
    </div>
  </main>
);
