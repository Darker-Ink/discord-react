import { useState } from 'react';
import { showToast } from 'discord-mana';
import { toggleRsvp } from '@/features/events/lib/actions';
import { NO_ANSWER, hasOccurrenceAnswer, isInterested, toggleAnswer } from '@/features/events/lib/rsvp';
import type { EventDetails, EventRsvp } from '@/features/events/lib/types';
import { eventModals } from '@/features/events/modals';
import { errorMessage } from '@/features/modals';

/** The user's answer for an event, or for one event of a series. */
export const useEventRsvp = ({ event, rsvp: savedRsvp = NO_ANSWER }: EventDetails, occurrenceId: string | null) => {
  // The saved one can still be loading when this shows up.
  const [changedRsvp, setRsvp] = useState<EventRsvp>();
  const rsvp = changedRsvp ?? savedRsvp;

  const toggle = async (id: string | null) => {
    setRsvp(toggleAnswer(rsvp, id));

    try {
      await toggleRsvp(event, rsvp, id);
    } catch (error) {
      setRsvp(rsvp);
      showToast({ text: errorMessage(error), variant: 'critical' });
    }
  };

  const ask = () => {
    if (!occurrenceId || hasOccurrenceAnswer(rsvp, occurrenceId)) {
      return toggle(occurrenceId);
    }

    return eventModals.rsvp.open({
      isInterested: rsvp.series,
      onSubmit: (scope) => toggle(scope === 'series' ? null : occurrenceId),
    });
  };

  return {
    isInterested: isInterested(rsvp, occurrenceId),
    canChangeSeries: !hasOccurrenceAnswer(rsvp, occurrenceId),
    toggle,

    /** Asks which events of a series it's for when it isn't clear. */
    ask,
  };
};
