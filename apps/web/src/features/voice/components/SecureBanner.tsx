import { LockIcon, Text } from 'discord-mana';
import styles from './SecureBanner.module.css';

/** The green line at the end of the connection's details. */
export const SecureBanner = ({ text }: { text: string }) => (
  <div className={styles.banner}>
    <LockIcon size="xxs" color="currentColor" />

    <Text variant="body-xs/medium" color="currentColor">
      {text}
    </Text>
  </div>
);
