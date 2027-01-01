import { hasOccurrenceRsvp, isInterestedInEvent, NO_RSVP } from '@discord/core';
import type { EventDetails } from '@/features/events/lib/types';
import { eventModals } from '@/features/events/modals';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';

/** The user's answer for an event, or for one event of a series. */
export const useEventRsvp = ({ event }: EventDetails, occurrenceId: string | null) => {
  const userId = useCurrentUser()?.id ?? '';
  const rsvp = useClientStore('eventRsvps', ({ rsvps }) => rsvps[event.id]?.[userId]) ?? NO_RSVP;
  const hasAnswer = hasOccurrenceRsvp(rsvp, occurrenceId);

  /** When it fails the old answer comes back. */
  const toggle = async (id: string | null) => {
    await client.scheduledEvents.toggleRsvp(event, id).catch(() => undefined);
  };

  const ask = () => {
    if (!occurrenceId || hasAnswer) {
      return toggle(occurrenceId);
    }

    return eventModals.rsvp.open({
      isInterested: rsvp.series,
      onSubmit: (scope) => void toggle(scope === 'series' ? null : occurrenceId),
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
