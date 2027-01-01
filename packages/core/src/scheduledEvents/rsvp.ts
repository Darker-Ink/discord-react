import { RsvpResponse } from '@core/constants';
import { omit } from '@core/lib';
import type { EventRsvp, EventUser } from '@core/types';

export const NO_RSVP: EventRsvp = { series: false, occurrences: {} };

/** Whether there's an answer for this event of the series alone. */
export const hasOccurrenceRsvp = (rsvp: EventRsvp, occurrenceId: string | null) => {
  return Boolean(occurrenceId) && occurrenceId! in rsvp.occurrences;
};

/** Without an occurrence it's for the series, or an event that happens once. */
export const isInterestedInEvent = (rsvp: EventRsvp, occurrenceId: string | null) => {
  return (occurrenceId ? rsvp.occurrences[occurrenceId] : undefined) ?? rsvp.series;
};

type Answer = Pick<EventUser, 'guild_scheduled_event_exception_id' | 'response'>;

/** What's known of someone whose first answer this is. They only answer for an occurrence to differ from the series. */
const guessRsvp = ({ guild_scheduled_event_exception_id: occurrenceId, response }: Answer): EventRsvp => {
  return occurrenceId ? { series: response === RsvpResponse.Uninterested, occurrences: {} } : NO_RSVP;
};

export const addRsvp = (rsvp: EventRsvp | undefined, answer: Answer): EventRsvp => {
  const { guild_scheduled_event_exception_id: occurrenceId, response } = answer;
  const { series, occurrences } = rsvp ?? guessRsvp(answer);
  const isInterested = response !== RsvpResponse.Uninterested;

  return occurrenceId
    ? { series, occurrences: { ...occurrences, [occurrenceId]: isInterested } }
    : { series: isInterested, occurrences };
};

export const removeRsvp = ({ series, occurrences }: EventRsvp, occurrenceId: string | null): EventRsvp => {
  return occurrenceId ? { series, occurrences: omit(occurrences, occurrenceId) } : { series: false, occurrences };
};
