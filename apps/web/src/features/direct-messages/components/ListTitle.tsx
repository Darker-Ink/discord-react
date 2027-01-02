import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Heading, PlusMediumIcon } from 'discord-mana';
import { openNewMessage } from '@/features/dms';
import { RowAction } from '@/shared/components/RowAction';
import { ListOptions } from './ListOptions';
import styles from './ListTitle.module.css';

export const ListTitle = () => (
  <div className={styles.title}>
    <Heading className={styles.label} variant="body-sm/medium" color="none">
      {intl.string(t.DIRECT_MESSAGES)}
    </Heading>

    <div className={styles.actions}>
      <ListOptions className={clsx(styles.action, styles.more)} selectedClassName={styles.selected} />

      <RowAction
        className={styles.action}
        icon={PlusMediumIcon}
        label={intl.string(t.CREATE_MESSAGE)}
        onClick={() => void openNewMessage()}
      />
    </div>
  </div>
);
