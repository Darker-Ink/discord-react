import { hasOccurrenceRsvp, isInterestedInEvent, NO_RSVP } from '@discord-react/core';
import { showToast } from 'discord-mana';
import type { EventDetails } from '@/features/events/lib/types';
import { eventModals } from '@/features/events/modals';
import { errorMessage } from '@/features/modals';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';

/** The user's answer for an event, or for one event of a series. */
export const useEventRsvp = ({ event, rsvp: givenRsvp = NO_RSVP }: EventDetails, occurrenceId: string | null) => {
  const userId = useCurrentUser()?.id ?? '';
  const rsvp = useClientStore('eventRsvps', ({ rsvps }) => rsvps[event.id]?.[userId]) ?? givenRsvp;
  const hasAnswer = hasOccurrenceRsvp(rsvp, occurrenceId);

  const toggle = async (id: string | null) => {
    try {
      await client.scheduledEvents.toggleRsvp(event, id);
    } catch (error) {
      showToast({ text: errorMessage(error), variant: 'critical' });
    }
  };

  const ask = () => {
    if (!occurrenceId || hasAnswer) {
      return toggle(occurrenceId);
    }

    return eventModals.rsvp.open({
      isInterested: rsvp.series,
      onSubmit: (scope) => toggle(scope === 'series' ? null : occurrenceId),
    });
  };

  return {
    isInterested: isInterestedInEvent(rsvp, occurrenceId),
    canChangeSeries: !hasAnswer,
    toggle,

    /** Asks which events of a series it's for when it isn't clear. */
    ask,
  };
};
