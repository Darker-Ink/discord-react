import clsx from 'clsx';
import { Spinner } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './AppsLoading.module.css';

interface AppsLoadingProps {
  isLoading: boolean;

  /** What was there before is still visible under the spinner. */
  children: ReactNode;
}

export const AppsLoading = ({ isLoading, children }: AppsLoadingProps) => (
  <div className={styles.container}>
    {isLoading && (
      <div className={styles.cover}>
        <Spinner type={Spinner.Type.SPINNING_CIRCLE} />
      </div>
    )}

    <div className={clsx(isLoading && styles.old)}>{children}</div>
  </div>
);
