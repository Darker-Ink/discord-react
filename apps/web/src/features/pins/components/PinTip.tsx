import { Text } from 'discord-mana';
import styles from './PinTip.module.css';

/** How to pin something, for channels without pins. */
export const PinTip = ({ isPrivate }: { isPrivate: boolean }) => (
  <footer className={styles.tip}>
    <Text variant="body-sm/semibold" color="text-feedback-positive">
      Protip:
    </Text>

    <Text variant="body-sm/normal" color="text-subtle" className={styles.text}>
      {isPrivate
        ? 'You can pin a message from its context menu.'
        : "Users with the 'Pin Messages' permission can pin a message from its context menu."}
    </Text>
  </footer>
);
