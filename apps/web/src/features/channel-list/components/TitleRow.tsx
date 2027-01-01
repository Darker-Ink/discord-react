import { intl, t } from '@discord/i18n';
import { CircleXIcon, Clickable, Text, Tooltip } from 'discord-mana';
import type { TitleItem } from '@/features/channel-list/lib/listItems';
import styles from './TitleRow.module.css';

interface TitleRowProps extends TitleItem {
  height: number;
  onClear: (channelIds: string[]) => void;
}

/** The title of a part of the list that can't be closed. */
export const TitleRow = ({ title, clearableIds, height, onClear }: TitleRowProps) => (
  <li className={styles.row} style={{ height }}>
    <Text tag="span" className={styles.name} variant="body-sm/medium" color="none">
      {title}
    </Text>

    {clearableIds && (
      <Tooltip text={intl.string(t.CLEAR_RECENT_CHANNELS)} ariaHidden>
        <Clickable
          className={styles.clear}
          onClick={() => onClear(clearableIds)}
          aria-label={intl.formatToPlainString(t.CLEAR_CATEGORY_A11Y_LABEL, { categoryName: title })}
        >
          <CircleXIcon size="xs" color="currentColor" />
        </Clickable>
      </Tooltip>
    )}
  </li>
);
