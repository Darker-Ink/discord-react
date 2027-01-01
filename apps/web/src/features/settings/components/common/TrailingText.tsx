import { Text } from 'discord-mana';
import styles from './TrailingText.module.css';

interface TrailingTextProps {
  children: string;
}

/** What a row is at, before its arrow. */
export const TrailingText = ({ children }: TrailingTextProps) => (
  <Text className={styles.text} variant="body-md/medium">
    {children}
  </Text>
);
