import { Text } from 'discord-mana';
import styles from './TagCount.module.css';

/** How many tags are picked. */
export const TagCount = ({ count }: { count: number }) => (
  <div className={styles.count}>
    <Text variant="body-xs/medium" color="none" tabularNumbers>
      {count}
    </Text>
  </div>
);
