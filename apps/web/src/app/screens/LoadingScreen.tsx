import { Spinner } from 'discord-mana';
import styles from './LoadingScreen.module.css';

/** Until the server list and channels are there. */
export const LoadingScreen = () => (
  <main className={styles.screen}>
    <Spinner />
  </main>
);
