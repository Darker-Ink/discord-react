import { intl, t } from '@discord-react/intl';
import { Text } from 'discord-mana';
import styles from './PinTip.module.css';

/** How to pin something, for channels without pins. */
export const PinTip = ({ isPrivate }: { isPrivate: boolean }) => (
  <footer className={styles.tip}>
    <Text variant="body-sm/semibold" color="text-feedback-positive">
      {intl.string(t.FORM_LABEL_ROLES_PRO_TIP)}:
    </Text>

    <Text variant="body-sm/normal" color="text-subtle" className={styles.text}>
      {intl.string(isPrivate ? t.PINNED_MESSAGES_PRO_TIP_BODY_DMS : t.PINNED_MESSAGES_PRO_TIP_BODY_CHANNEL)}
    </Text>
  </footer>
);
