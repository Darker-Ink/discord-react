import { memo, useMemo, type ReactNode } from 'react';
import clsx from 'clsx';
import { formatCalendarTime, formatDate, Tooltip } from '@discord-mana/components';
import styles from './Message.module.css';

// Compact timestamps get a width class so they line up: "4:20 PM" vs "12:00 PM" vs 24h and Asian locales.
const getCompactWidthClass = (formatted: string) =>
  /(AM|PM)$/.test(formatted)
    ? styles.latin24CompactTimeStamp
    : formatted.length <= 5
      ? styles.latin12CompactTimeStamp
      : styles.asianCompactTimeStamp;

/**
 * The width class compact lines without their own timestamp (reply bars, "used /command") take, so their content
 * lines up with the messages' timestamps: the current time's width in the viewer's format.
 */
export const useCompactTimestampWidthClass = (compact: boolean) =>
  useMemo(() => (compact ? getCompactWidthClass(formatDate(new Date(), 'LT')) : null), [compact]);

export interface MessageTimestampProps {
  /** ISO 8601 timestamp or Date. */
  timestamp: string | Date;
  children?: ReactNode;
  className?: string;
  compact?: boolean;
  isVisibleOnlyOnHover?: boolean;
  cozyAlt?: boolean;
  isInline?: boolean;
  id?: string;
  isEdited?: boolean;
  tooltipPosition?: 'top' | 'bottom' | 'left' | 'right';
}

/** A message's time, with the full date in a tooltip ("— 4:20 PM" in cozy headers, "(edited)" after edits). */
export const MessageTimestamp = memo(
  ({
    children,
    className,
    compact = false,
    timestamp,
    isVisibleOnlyOnHover = false,
    cozyAlt = false,
    isInline = true,
    id,
    isEdited: _isEdited = false,
    tooltipPosition,
  }: MessageTimestampProps) => {
    const date = useMemo(() => new Date(timestamp), [timestamp]);
    const long = useMemo(() => formatDate(date, 'LLLL'), [date]);
    const formatted = useMemo(
      () => (compact ? formatDate(date, 'LT') : formatCalendarTime(date, { timeOnlyToday: true })),
      [date, compact],
    );
    const widthClass = useMemo(() => (compact ? getCompactWidthClass(formatted) : null), [compact, formatted]);
    return (
      <span
        className={clsx(className, widthClass, {
          [styles.timestamp]: true,
          [styles.timestampVisibleOnHover]: isVisibleOnlyOnHover,
          [styles.timestampInline]: isInline,
          [styles.alt]: cozyAlt,
        })}
      >
        <Tooltip asContainer __unsupportedReactNodeAsText={long} position={tooltipPosition} delay={750}>
          <time id={id} dateTime={date.toISOString()}>
            {children ?? (
              <>
                <i className={styles.separator} aria-hidden>
                  {compact ? '[' : ' — '}
                </i>
                {formatted}
                {compact && (
                  <i className={styles.separator} aria-hidden>
                    {']'}{' '}
                  </i>
                )}
              </>
            )}
          </time>
        </Tooltip>
      </span>
    );
  },
);

MessageTimestamp.displayName = 'MessageTimestamp';
