import { UnknownGameIcon } from 'discord-mana';
import styles from './NothingCard.module.css';

/** For an empty list. */
export const NothingCard = ({ text }: { text: string }) => (
  <div className={styles.card}>
    <UnknownGameIcon size="custom" width={30} height={30} color="currentColor" className={styles.icon} />
    {text}
  </div>
);
