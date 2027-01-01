import { HOUR, MINUTE, getEventSchedule, getEventStatus } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { GuildScheduledEventEntityType, GuildScheduledEventStatus } from 'discord-api-types/v10';
import { formatEventDate, formatTime, isSameDay } from './dates';
import type { ScheduledEvent } from './types';

type EventPhase = 'planned' | 'soon' | 'late' | 'live' | 'over' | 'canceled';

export interface EventTime {
  phase: EventPhase;

  startText: string;

  /** Only when it has an end. */
  endText?: string;

  /** "Live Now", only while it's going on. */
  liveText?: string;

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

const joinDates = (start: string, end: string | undefined) => {
  return end ? intl.formatToPlainString(t.START_DATE_TO_END_DATE, { start, end }) : start;
};

const describeSoon = (start: Date, now: Date) => {
  const minutes = Math.floor((start.getTime() - now.getTime()) / MINUTE);

  return minutes > 0 ? intl.formatToPlainString(t.STARTING_IN_MINUTES, { minutes }) : intl.string(t.STARTING_SOON);
};

export const getEventTime = (
  event: ScheduledEvent,
  occurrenceId: string | null,
  now: Date,
  { withEnd = false }: { withEnd?: boolean } = {},
): EventTime => {
  const { start, end: knownEnd } = getEventSchedule(event, occurrenceId);
  const end = withEnd ? knownEnd : null;
  const phase = getPhase(getEventStatus(event, occurrenceId), start, now);
  const startText = formatEventDate(start, now);
  const endText = end ? (isSameDay(start, end) ? formatTime(end) : formatEventDate(end, now)) : undefined;

  if (phase === 'live') {
    const liveText = intl.string(
      event.entity_type === GuildScheduledEventEntityType.External
        ? t.STAGE_CHANNEL_HAPPENING_NOW
        : t.STAGE_CHANNEL_LIVE_NOW,
    );

    return { phase, startText, endText, liveText, text: joinDates(liveText, endText) };
  }

  if (phase === 'soon' || phase === 'late') {
    return { phase, startText, endText, text: describeSoon(start, now) };
  }

  return { phase, startText, endText, text: joinDates(startText, endText) };
};

/** An event can be started from 15 minutes before its time. */
export const canStart = (event: ScheduledEvent, now: Date) => {
  return Date.parse(event.scheduled_start_time) - now.getTime() <= 15 * MINUTE;
};
