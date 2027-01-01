import { Spinner } from 'discord-mana';
import styles from './InboxSpinner.module.css';

export const InboxSpinner = () => (
  <div className={styles.spinner}>
    <Spinner />
  </div>
);
