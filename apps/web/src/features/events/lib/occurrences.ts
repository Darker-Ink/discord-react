import { GuildScheduledEventStatus } from 'discord-api-types/v10';
import { createIdFromDate, getDateFromId } from './snowflakes';
import type { ScheduledEvent } from './types';

export interface Schedule {
  start: Date;
  end: Date | null;
}

const toDate = (value: string | null | undefined) => (value ? new Date(value) : null);

/** The id of the next event of a series, or null for an event that happens once. */
export const getNextOccurrenceId = (event: ScheduledEvent) => {
  return event.recurrence_rule ? createIdFromDate(new Date(event.scheduled_start_time)) : null;
};

export const findException = (event: ScheduledEvent, occurrenceId: string | null) => {
  return event.guild_scheduled_event_exceptions?.find((exception) => exception.event_exception_id === occurrenceId);
};

/** When one event of a series happens if nobody changed it. */
export const getPlannedSchedule = (event: ScheduledEvent, occurrenceId: string | null): Schedule => {
  const start = new Date(event.scheduled_start_time);
  const end = toDate(event.scheduled_end_time);

  if (!occurrenceId) {
    return { start, end };
  }

  const plannedStart = getDateFromId(occurrenceId);

  return {
    start: plannedStart,
    end: end && new Date(plannedStart.getTime() + end.getTime() - start.getTime()),
  };
};

export const getSchedule = (event: ScheduledEvent, occurrenceId: string | null): Schedule => {
  const planned = getPlannedSchedule(event, occurrenceId);
  const exception = findException(event, occurrenceId);

  return {
    start: toDate(exception?.scheduled_start_time) ?? planned.start,
    end: toDate(exception?.scheduled_end_time) ?? planned.end,
  };
};

/** Only the next event of a series can be running, the later ones are always planned. */
export const getStatus = (event: ScheduledEvent, occurrenceId: string | null) => {
  if (findException(event, occurrenceId)?.is_canceled) {
    return GuildScheduledEventStatus.Canceled;
  }

  if (occurrenceId === getNextOccurrenceId(event)) {
    return event.status;
  }

  return getSchedule(event, occurrenceId).start < new Date(event.scheduled_start_time)
    ? GuildScheduledEventStatus.Completed
    : GuildScheduledEventStatus.Scheduled;
};

export const isActive = (event: ScheduledEvent) => event.status === GuildScheduledEventStatus.Active;
