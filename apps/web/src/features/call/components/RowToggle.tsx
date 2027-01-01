import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { ChevronSmallDownIcon, Clickable, GroupIcon, Tooltip } from 'discord-mana';
import { setRowHidden, useIsRowHidden } from '@/features/call/lib/callScreens';
import styles from './RowToggle.module.css';

/** Hides the small tiles under the large one, or shows them again. */
export const RowToggle = ({ channelId }: { channelId: string }) => {
  const isHidden = useIsRowHidden(channelId);
  const label = intl.string(isHidden ? t.VIDEO_CALL_SHOW_MEMBERS : t.VIDEO_CALL_HIDE_MEMBERS);

  return (
    <Tooltip text={label}>
      <Clickable
        className={styles.button}
        aria-label={label}
        onClick={(event) => {
          event.stopPropagation();
          setRowHidden(channelId, !isHidden);
        }}
      >
        <ChevronSmallDownIcon className={clsx(styles.arrow, isHidden && styles.up)} size="md" color="currentColor" />
        <GroupIcon className={styles.people} size="md" color="currentColor" />
      </Clickable>
    </Tooltip>
  );
};
