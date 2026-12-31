import clsx from 'clsx';
import { FocusRing } from 'discord-mana';
import type { MouseEventHandler, ReactNode } from 'react';
import { Link } from 'wouter';
import styles from './ListRow.module.css';
import { UnreadPill } from './UnreadPill';

const FOCUS_OFFSET = { top: 2, bottom: 2, right: 4 };

export interface ListRowProps {
  /** Null when it can't be opened. */
  href: string | null;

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

  /** Next to the link, so it can have its own buttons. */
  trailing?: ReactNode;
}

/** A row of the channel list or the DM list. */
export const ListRow = ({
  href,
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
  trailing,
}: ListRowProps) => {
  const isHighlighted = isUnread && !isMuted && !isSelected;

  return (
    <li
      className={clsx(
        styles.row,
        isSelected && styles.selected,
        isHighlighted && styles.unread,
        isMuted && !isSelected && styles.muted,
        href === null && styles.disabled,
        className,
      )}
      style={{ height }}
      onContextMenu={onContextMenu}
      onMouseEnter={() => onHoverChange?.(true)}
      onMouseLeave={() => onHoverChange?.(false)}
    >
      <UnreadPill size="small" isUnread={isHighlighted || hasQuietUnread} isDimmed={isMuted} isQuiet={hasQuietUnread} />
      {leading}

      <div className={styles.content}>
        {background}

        {href === null ? (
          <div className={styles.link} role="link" aria-disabled aria-label={label}>
            {children}
          </div>
        ) : (
          <FocusRing offset={FOCUS_OFFSET}>
            <Link
              className={styles.link}
              href={href}
              draggable={false}
              aria-label={label}
              aria-current={isSelected ? 'page' : undefined}
            >
              {children}
            </Link>
          </FocusRing>
        )}

        <div className={styles.trailing}>{trailing}</div>
      </div>
    </li>
  );
};
