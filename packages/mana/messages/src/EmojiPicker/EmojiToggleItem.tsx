import type { RefObject } from 'react';
import clsx from 'clsx';
import { FocusRing } from '@discord-mana/components';
import type { EmojiGridToggle } from './emojiPickerData';
import { useEmojiPickerI18n } from './emojiPickerI18n';
import type { GridItemProps } from './useGridNavigator';
import rowStyles from './EmojiPickerListRow.module.css';
import styles from './EmojiToggleItem.module.css';

const CHEVRON =
  'M10.1953 13.5286C10.4556 13.2682 10.8777 13.2682 11.1381 13.5286L16 18.3905L20.8619 13.5286C21.1223 13.2682 21.5444 13.2682 21.8047 13.5286C22.0651 13.7889 22.0651 14.211 21.8047 14.4714L16.4714 19.8047C16.2111 20.0651 15.7889 20.0651 15.5286 19.8047L10.1953 14.4714C9.93491 14.211 9.93491 13.7889 10.1953 13.5286Z';

interface EmojiToggleItemProps {
  toggle: EmojiGridToggle;
  isInspected: boolean;
  isLargeSize: boolean;
  isMediumSize: boolean;
  itemProps: Partial<GridItemProps>;
  onInspect: () => void;
  onToggle: () => void;
}

/** Shows all emoji of a locked server, or only its first rows again. */
export const EmojiToggleItem = ({
  toggle,
  isInspected,
  isLargeSize,
  isMediumSize,
  itemProps,
  onInspect,
  onToggle,
}: EmojiToggleItemProps) => {
  const i18n = useEmojiPickerI18n();
  const { ref, tabIndex, onFocus, ...cellProps } = itemProps;

  return (
    <li {...cellProps}>
      <FocusRing>
        <button
          ref={ref as RefObject<HTMLButtonElement>}
          aria-label={toggle.isExpanded ? i18n.VIEW_LESS_EMOJI : i18n.VIEW_ALL_GUILD_EMOJI}
          className={clsx(rowStyles.emojiItem, {
            [rowStyles.emojiItemLarge]: isLargeSize,
            [rowStyles.emojiItemMedium]: isMediumSize,
          })}
          tabIndex={tabIndex}
          onFocus={onFocus ?? onInspect}
          onMouseOver={onInspect}
          onClick={(event) => {
            event.stopPropagation();
            onToggle();
          }}
        >
          <svg viewBox="0 0 32 32" fill="none" className={clsx(styles.icon, { [styles.expanded]: toggle.isExpanded })}>
            {isInspected ? <rect width="32" height="32" rx="16" fill="currentColor" fillOpacity="0.1" /> : null}
            <rect x="0.5" y="0.5" width="31" height="31" rx="15.5" stroke="currentColor" strokeOpacity="0.15" />
            <path d={CHEVRON} fill="currentColor" />
          </svg>
        </button>
      </FocusRing>
    </li>
  );
};

EmojiToggleItem.displayName = 'EmojiToggleItem';
