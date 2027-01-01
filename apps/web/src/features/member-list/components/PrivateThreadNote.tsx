import { intl, t } from '@discord-react/intl';
import { LockIcon, Text } from 'discord-mana';
import styles from './PrivateThreadNote.module.css';

/** Who can see a private thread, under its members. */
export const PrivateThreadNote = () => (
  <>
    <div className={styles.divider} />

    <Text variant="body-sm/medium" color="text-default" className={styles.title}>
      <LockIcon size="xxs" color="currentColor" />
      {intl.string(t.THREAD_BROWSER_PRIVATE)}
    </Text>

    <Text variant="body-sm/normal" color="text-default" className={styles.text}>
      {intl.string(t.MEMBER_LIST_PRIVATE_THREAD_INSTRUCTIONS)}
    </Text>
  </>
);
