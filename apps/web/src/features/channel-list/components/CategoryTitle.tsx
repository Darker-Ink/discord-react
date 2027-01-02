import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { ChevronSmallDownIcon, Clickable, PlusMediumIcon, Text, Tooltip } from 'discord-mana';
import type { MouseEvent } from 'react';
import { RowAction } from '@/shared/components/RowAction';
import { useRovingFocus } from '@/shared/hooks/useRovingFocus';
import { useChannelRow } from '@/features/channel-list/hooks/useChannelRow';
import styles from './CategoryRow.module.css';

interface CategoryTitleProps {
  channel: Channel;
  isCollapsed: boolean;
  isMuted: boolean;
  height: number;
  onToggle: () => void;
  onContextMenu: (event: MouseEvent<HTMLElement>) => void;

  /** The button at the end. Without it there's none. */
  onAdd?: () => void;

  addLabel: string;
}

/** The title of a category, which opens and closes it. */
export const CategoryTitle = ({
  channel,
  isCollapsed,
  isMuted,
  height,
  onToggle,
  onContextMenu,
  onAdd,
  addLabel,
}: CategoryTitleProps) => {
  const { dragProps, dragClassName } = useChannelRow(channel);
  const focusProps = useRovingFocus(channel.id);

  return (
    <li
      className={clsx(styles.row, isCollapsed && styles.collapsed, isMuted && styles.muted, dragClassName)}
      style={{ height }}
      {...dragProps}
      onContextMenu={onContextMenu}
    >
      <Clickable
        {...focusProps}
        className={styles.button}
        onClick={onToggle}
        aria-expanded={!isCollapsed}
        aria-label={intl.formatToPlainString(t.CATEGORY_A11Y_LABEL, { categoryName: channel.name ?? '' })}
      >
        <Tooltip text={channel.name} delay={500} overflowOnly ariaHidden>
          <Text tag="span" className={styles.name} variant="body-sm/medium" color="none">
            {channel.name}
          </Text>
        </Tooltip>

        <ChevronSmallDownIcon className={styles.icon} size="custom" color="currentColor" />
      </Clickable>

      {onAdd && (
        <RowAction
          className={styles.add}
          tabIndex={focusProps.tabIndex}
          icon={PlusMediumIcon}
          label={addLabel}
          onClick={onAdd}
        />
      )}
    </li>
  );
};
