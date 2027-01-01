import { SECOND, ScheduledEventStatus } from '@core/constants';
import { getSnowflakeAt, getSnowflakeTime } from '@core/lib';
import type { ScheduledEvent } from '@core/types';

/** When an event happens. */
export interface EventSchedule {
  start: Date;
  end: Date | null;
}

/** One event of a series is identified by the time it was first planned for, as an id. */
export const getOccurrenceId = (date: Date) => getSnowflakeAt(Math.floor(date.getTime() / SECOND) * SECOND);

export const getOccurrenceDate = (occurrenceId: string) => new Date(getSnowflakeTime(occurrenceId));

const toDate = (value: string | null | undefined) => (value ? new Date(value) : null);

/** The id of the next event of a series, or null for an event that happens once. */
export const getNextOccurrenceId = (event: ScheduledEvent) => {
  return event.recurrence_rule ? getOccurrenceId(new Date(event.scheduled_start_time)) : null;
};

export const findEventException = (event: ScheduledEvent, occurrenceId: string | null) => {
  return event.guild_scheduled_event_exceptions?.find((exception) => exception.event_exception_id === occurrenceId);
};

/** When one event of a series happens if nobody changed it. */
export const getPlannedEventSchedule = (event: ScheduledEvent, occurrenceId: string | null): EventSchedule => {
  const start = new Date(event.scheduled_start_time);
  const end = toDate(event.scheduled_end_time);

  if (!occurrenceId) {
    return { start, end };
  }

  const plannedStart = getOccurrenceDate(occurrenceId);

  return {
    start: plannedStart,
    end: end && new Date(plannedStart.getTime() + end.getTime() - start.getTime()),
  };
};

export const getEventSchedule = (event: ScheduledEvent, occurrenceId: string | null): EventSchedule => {
  const planned = getPlannedEventSchedule(event, occurrenceId);
  const exception = findEventException(event, occurrenceId);

  return {
    start: toDate(exception?.scheduled_start_time) ?? planned.start,
    end: toDate(exception?.scheduled_end_time) ?? planned.end,
  };
};

/** Only the next event of a series can be running, the later ones are always planned. */
export const getEventStatus = (event: ScheduledEvent, occurrenceId: string | null) => {
  if (findEventException(event, occurrenceId)?.is_canceled) {
    return ScheduledEventStatus.Canceled;
  }

  if (occurrenceId === getNextOccurrenceId(event)) {
    return event.status;
  }

  return getEventSchedule(event, occurrenceId).start < new Date(event.scheduled_start_time)
    ? ScheduledEventStatus.Completed
    : ScheduledEventStatus.Scheduled;
};

export const isEventActive = (event: ScheduledEvent) => event.status === ScheduledEventStatus.Active;
