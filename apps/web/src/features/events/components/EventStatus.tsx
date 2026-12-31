import clsx from 'clsx';
import { Badge, CalendarIcon, ClockIcon, Text, Tooltip } from 'discord-mana';
import { useNow } from '@/features/events/hooks/useNow';
import { getEventTime, type EventTime } from '@/features/events/lib/eventTime';
import { getSchedule } from '@/features/events/lib/occurrences';
import { describeRepeat } from '@/features/events/lib/recurrence';
import type { ScheduledEvent } from '@/features/events/lib/types';
import styles from './EventStatus.module.css';

interface EventStatusProps {
  event: ScheduledEvent;
  occurrenceId: string | null;

  /** Adds how often it repeats. */
  showRepeat?: boolean;

  /** Shows a badge in place of the icon. */
  isNew?: boolean;

  className?: string;
}

const isSoon = ({ phase }: EventTime) => phase === 'soon' || phase === 'late';

const EventTimeText = ({ time }: { time: EventTime }) => {
  if (time.phase === 'live') {
    return (
      <Text variant="body-sm/semibold">
        <Text tag="span" variant="body-sm/semibold" color="text-feedback-positive">
          {time.startText}
        </Text>

        {time.endText && ` — Ends ${time.endText}`}
      </Text>
    );
  }

  return (
    <Text variant="body-sm/semibold" color={isSoon(time) ? 'text-brand' : 'text-default'}>
      {time.text}
    </Text>
  );
};

/** When it is, or how it's going. */
export const EventStatus = ({ event, occurrenceId, showRepeat, isNew, className }: EventStatusProps) => {
  const time = getEventTime(event, occurrenceId, useNow());
  const Icon = time.phase === 'over' ? ClockIcon : CalendarIcon;

  const repeat =
    showRepeat && event.recurrence_rule
      ? describeRepeat(event.recurrence_rule, getSchedule(event, occurrenceId).start)
      : null;

  return (
    <Tooltip text={time.startText} position="right" shouldShow={isSoon(time)}>
      <div className={clsx(styles.status, { [styles.repeating]: repeat }, className)}>
        {isNew && (time.phase === 'planned' || isSoon(time)) ? (
          <Badge type="new" variant="primary" />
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
          <EventTimeText time={time} />
          {repeat && <Text variant="body-xs/normal">{repeat}</Text>}
        </div>
      </div>
    </Tooltip>
  );
};
