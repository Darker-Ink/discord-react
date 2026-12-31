import type { EventRsvp } from './types';

export const NO_ANSWER: EventRsvp = { series: false, occurrences: {} };

export const isInterested = (rsvp: EventRsvp, occurrenceId: string | null) => {
  const answer = occurrenceId ? rsvp.occurrences[occurrenceId] : undefined;

  return answer ?? rsvp.series;
};

/** Whether there's an answer for this event of the series alone. */
export const hasOccurrenceAnswer = (rsvp: EventRsvp, occurrenceId: string | null) => {
  return !!occurrenceId && occurrenceId in rsvp.occurrences;
};

/** The answers after switching between interested and not interested. Without an occurrence it's for the series. */
export const toggleAnswer = (rsvp: EventRsvp, occurrenceId: string | null): EventRsvp => {
  if (!occurrenceId) {
    return { ...rsvp, series: !rsvp.series };
  }

  if (!hasOccurrenceAnswer(rsvp, occurrenceId)) {
    return { ...rsvp, occurrences: { ...rsvp.occurrences, [occurrenceId]: !rsvp.series } };
  }

  // Back to the answer for the series, which is the opposite.
  const { [occurrenceId]: _removed, ...occurrences } = rsvp.occurrences;

  return { ...rsvp, occurrences };
};

interface Answer {
  eventId: string;
  occurrenceId: string | null;
  isInterested: boolean;
}

export const groupAnswers = (answers: Answer[]) => {
  const byEvent: Record<string, EventRsvp> = {};

  for (const { eventId, occurrenceId, isInterested: response } of answers) {
    const { series, occurrences } = byEvent[eventId] ?? NO_ANSWER;

    byEvent[eventId] = occurrenceId
      ? { series, occurrences: { ...occurrences, [occurrenceId]: response } }
      : { series: response, occurrences };
  }

  return byEvent;
};
