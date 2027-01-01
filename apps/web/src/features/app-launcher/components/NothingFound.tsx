import { Text } from 'discord-mana';
import styles from './NothingFound.module.css';

export const NothingFound = ({ text }: { text: string }) => (
  <div className={styles.empty} role="status">
    <Text variant="body-md/medium" color="text-muted">
      {text}
    </Text>
  </div>
);
