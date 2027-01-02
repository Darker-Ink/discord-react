import clsx from 'clsx';
import { Clickable, FocusRing, Tooltip } from 'discord-mana';
import type { HTMLAttributes, MouseEventHandler, ReactNode, Ref } from 'react';
import { Link } from 'wouter';
import styles from './ListRow.module.css';
import { useRovingFocus } from '@/shared/hooks/useRovingFocus';
import { UnreadPill } from './UnreadPill';

const FOCUS_OFFSET = { top: 2, bottom: 2, right: 4 };

export interface ListRowProps {
  /** For the arrow keys, in a list that has them. */
  id: string;

  /** Null when it can't be opened, or does something else. */
  href: string | null;

  /** For rows that don't only open something. */
  onClick?: () => void;

  /** Only for rows with `onClick`. */
  tooltip?: string | null;

  rowRef?: Ref<HTMLLIElement>;

  /** For rows that are dragged, and for things that are dragged here. */
  dragProps?: Pick<HTMLAttributes<HTMLElement>, 'draggable' | 'onDragOver' | 'onDragLeave' | 'onDrop'>;

  /** What screen readers say. */
  label: string;

  /** In pixels, with the space to the next row. Lists that only draw what's visible need to know it. */
  height: number;

  isSelected?: boolean;
  isUnread?: boolean;
  isMuted?: boolean;

  /** There's something new, but it isn't important enough to highlight the row. */
  hasQuietUnread?: boolean;

  onContextMenu?: MouseEventHandler<HTMLElement>;
  onHoverChange?: (isHovered: boolean) => void;
  className?: string;

  /** Drawn behind everything, like a nameplate. */
  background?: ReactNode;

  /** Before the row, in the space that `className` makes for it. */
  leading?: ReactNode;

  children: ReactNode;

  /** A second line under the others. */
  subtitle?: ReactNode;

  /** Next to the link, so it can have its own buttons. */
  trailing?: ReactNode;
}

/** A row of the channel list or the DM list. */
export const ListRow = ({
  id,
  href,
  onClick,
  tooltip = null,
  rowRef,
  dragProps,
  label,
  height,
  isSelected = false,
  isUnread = false,
  isMuted = false,
  hasQuietUnread = false,
  onContextMenu,
  onHoverChange,
  className,
  background,
  leading,
  children,
  subtitle,
  trailing,
}: ListRowProps) => {
  const focusProps = useRovingFocus(id);
  const isHighlighted = isUnread && !isMuted && !isSelected;

  const renderLink = () => {
    if (href !== null) {
      return (
        <FocusRing offset={FOCUS_OFFSET}>
          <Link
            {...focusProps}
            className={styles.link}
            href={href}
            draggable={false}
            aria-label={label}
            aria-current={isSelected ? 'page' : undefined}
          >
            {children}
          </Link>
        </FocusRing>
      );
    }

    return onClick ? (
      <Tooltip text={tooltip}>
        <Clickable
          {...focusProps}
          className={styles.link}
          focusProps={{ offset: FOCUS_OFFSET }}
          aria-label={label}
          aria-current={isSelected ? 'page' : undefined}
          onClick={onClick}
        >
          {children}
        </Clickable>
      </Tooltip>
    ) : (
      <div className={styles.link} role="link" aria-disabled aria-label={label}>
        {children}
      </div>
    );
  };

  return (
    <li
      ref={rowRef}
      className={clsx(
        styles.row,
        isSelected && styles.selected,
        isHighlighted && styles.unread,
        isMuted && !isSelected && styles.muted,
        href === null && !onClick && styles.disabled,
        className,
      )}
      style={{ height }}
      onContextMenu={onContextMenu}
      onMouseEnter={() => onHoverChange?.(true)}
      onMouseLeave={() => onHoverChange?.(false)}
      {...dragProps}
    >
      <UnreadPill size="small" isUnread={isHighlighted || hasQuietUnread} isDimmed={isMuted} isQuiet={hasQuietUnread} />
      {leading}

      <div className={clsx(styles.content, subtitle && styles.twoLines)}>
        {background}
        {renderLink()}
        <div className={styles.trailing}>{trailing}</div>
        {subtitle && <div className={styles.subtitle}>{subtitle}</div>}
      </div>
    </li>
  );
};
