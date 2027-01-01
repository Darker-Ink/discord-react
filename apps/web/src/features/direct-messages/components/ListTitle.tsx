import { intl, t } from '@discord-react/intl';
import clsx from 'clsx';
import { Heading, MoreHorizontalIcon, PlusMediumIcon } from 'discord-mana';
import { openNewMessage } from '@/features/dms';
import { RowAction } from '@/shared/components/RowAction';
import styles from './ListTitle.module.css';

/** What's behind "More" doesn't exist yet. */
export const ListTitle = () => (
  <div className={styles.title}>
    <Heading className={styles.label} variant="body-sm/medium" color="none">
      {intl.string(t.DIRECT_MESSAGES)}
    </Heading>

    <div className={styles.actions}>
      <RowAction
        className={clsx(styles.action, styles.more)}
        icon={MoreHorizontalIcon}
        label={intl.string(t.CLEAN_UP_INACTIVE_GDMS_MORE_TOOLTIP)}
      />

      <RowAction
        className={styles.action}
        icon={PlusMediumIcon}
        label={intl.string(t.CREATE_MESSAGE)}
        onClick={() => void openNewMessage()}
      />
    </div>
  </div>
);
