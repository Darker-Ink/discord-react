import type { ReactNode } from 'react';
import styles from './SampleScreen.module.css';

/** For pages that aren't modals. It puts them where they are in the app. */
export const SampleScreen = ({ children }: { children: ReactNode }) => (
  <div role="group" className={styles.screen}>
    {children}
  </div>
);
