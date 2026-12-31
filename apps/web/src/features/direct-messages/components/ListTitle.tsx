import clsx from 'clsx';
import { Heading, MoreHorizontalIcon, PlusMediumIcon } from 'discord-mana';
import { openNewMessage } from '@/features/dms';
import { RowAction } from '@/shared/components/RowAction';
import styles from './ListTitle.module.css';

/** What's behind "More" doesn't exist yet. */
export const ListTitle = () => (
  <div className={styles.title}>
    <Heading className={styles.label} variant="body-sm/medium" color="none">
      Direct Messages
    </Heading>

    <div className={styles.actions}>
      <RowAction className={clsx(styles.action, styles.more)} icon={MoreHorizontalIcon} label="More" />

      <RowAction
        className={styles.action}
        icon={PlusMediumIcon}
        label="Create Message"
        onClick={() => void openNewMessage()}
      />
    </div>
  </div>
);
