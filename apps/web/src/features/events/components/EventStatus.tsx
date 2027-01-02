import { getEventSchedule } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import type { ReactNode } from 'react';
import { Badge, CalendarIcon, ClockIcon, Text, Tooltip, type TextProps } from 'discord-mana';
import { useNow } from '@/features/events/hooks/useNow';
import { getEventTime, type EventTime } from '@/features/events/lib/eventTime';
import { describeRepeat } from '@/features/events/lib/recurrence';
import type { ScheduledEvent } from '@/features/events/lib/types';
import styles from './EventStatus.module.css';

interface EventStatusProps {
  event: ScheduledEvent;
  occurrenceId: string | null;

  showsEnd?: boolean;

  /** Adds how often it repeats. */
  showRepeat?: boolean;

  /** Shows a badge in place of the icon. */
  isNew?: boolean;

  /** In place of "Live Now". */
  liveText?: string;

  textVariant?: TextProps['variant'];

  className?: string;
}

const isSoon = ({ phase }: EventTime) => phase === 'soon' || phase === 'late';

const LiveText = ({
  children,
  variant = 'body-sm/semibold',
}: {
  children: ReactNode;
  variant?: TextProps['variant'];
}) => (
  <Text className={styles.liveText} variant={variant} color="text-feedback-positive">
    {children}
  </Text>
);

const EventTimeText = ({ time, variant }: { time: EventTime; variant: TextProps['variant'] }) => {
  if (time.phase === 'live') {
    return (
      <Text variant={variant}>
        {time.endText ? (
          intl.format(t.START_DATE_TO_END_DATE_WITH_COLOR, {
            start: time.liveText,
            startHook: (text, key) => <LiveText key={key}>{text}</LiveText>,
            end: time.endText,
          })
        ) : (
          <LiveText variant={variant}>{time.liveText}</LiveText>
        )}
      </Text>
    );
  }

  return (
    <Text variant={variant} color={isSoon(time) ? 'text-brand' : 'text-default'}>
      {time.text}
    </Text>
  );
};

/** When it is, or how it's going. */
export const EventStatus = ({
  event,
  occurrenceId,
  showsEnd,
  showRepeat,
  isNew,
  liveText,
  textVariant = 'body-sm/semibold',
  className,
}: EventStatusProps) => {
  const time = getEventTime(event, occurrenceId, useNow(), { withEnd: showsEnd });
  const Icon = time.phase === 'over' ? ClockIcon : CalendarIcon;

  const repeat =
    showRepeat && event.recurrence_rule
      ? describeRepeat(event.recurrence_rule, getEventSchedule(event, occurrenceId).start)
      : null;

  return (
    <div className={clsx(styles.status, { [styles.repeating]: repeat }, className)}>
      <Tooltip text={isSoon(time) ? time.startText : null} position="right">
        <div className={clsx(styles.status, { [styles.repeating]: repeat }, className)}>
          {isNew && (time.phase === 'planned' || isSoon(time)) ? (
            <div className={styles.new}>
              <Badge type="new" variant="primary" />
            </div>
          ) : (
            <Icon
              className={clsx(styles.icon, styles[time.phase])}
              size="custom"
              width={20}
              height={20}
              color="currentColor"
            />
          )}

          <div>
            <EventTimeText time={liveText ? { ...time, liveText } : time} variant={textVariant} />
            {repeat && <Text variant="body-xs/normal">{repeat}</Text>}
          </div>
        </div>
      </Tooltip>
    </div>
  );
};
