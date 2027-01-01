import { getEventSchedule, getEventStatus } from '@discord-react/core';
import { GuildScheduledEventEntityType, GuildScheduledEventStatus } from 'discord-api-types/v10';
import { HOUR, MINUTE, formatEventDate, formatTime, isSameDay } from './dates';
import type { ScheduledEvent } from './types';

type EventPhase = 'planned' | 'soon' | 'late' | 'live' | 'over' | 'canceled';

export interface EventTime {
  phase: EventPhase;

  /** When it starts, or "Live Now". */
  startText: string;

  /** Only when it has an end. */
  endText?: string;

  /** Everything in one line. */
  text: string;
}

const getPhase = (status: GuildScheduledEventStatus, start: Date, now: Date): EventPhase => {
  switch (status) {
    case GuildScheduledEventStatus.Canceled:
      return 'canceled';

    case GuildScheduledEventStatus.Active:
      return 'live';

    case GuildScheduledEventStatus.Completed:
      return 'over';
  }

  if (start <= now) {
    return 'late';
  }

  return start.getTime() - now.getTime() <= HOUR ? 'soon' : 'planned';
};

const describeSoon = (start: Date, now: Date) => {
  const minutes = Math.floor((start.getTime() - now.getTime()) / MINUTE);

  return minutes > 0 ? `Starting in ${minutes}m` : 'Starting soon';
};

export const getEventTime = (event: ScheduledEvent, occurrenceId: string | null, now: Date): EventTime => {
  const { start, end } = getEventSchedule(event, occurrenceId);
  const phase = getPhase(getEventStatus(event, occurrenceId), start, now);
  const startText = formatEventDate(start, now);
  const endText = end ? (isSameDay(start, end) ? formatTime(end) : formatEventDate(end, now)) : undefined;

  if (phase === 'live') {
    const liveText = event.entity_type === GuildScheduledEventEntityType.External ? 'Happening Now' : 'Live Now';

    return { phase, startText: liveText, endText, text: endText ? `${liveText} — Ends ${endText}` : liveText };
  }

  if (phase === 'soon' || phase === 'late') {
    return { phase, startText, endText, text: describeSoon(start, now) };
  }

  return { phase, startText, endText, text: endText ? `${startText} — ${endText}` : startText };
};

/** An event can be started from 15 minutes before its time. */
export const canStart = (event: ScheduledEvent, now: Date) => {
  return Date.parse(event.scheduled_start_time) - now.getTime() <= 15 * MINUTE;
};
