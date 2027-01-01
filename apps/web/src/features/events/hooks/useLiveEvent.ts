import type { ScheduledEvent } from '@discord/core';
import { useEffect, useMemo, useRef } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';

/** The event as it is now. One that isn't in the stores stays as it was given. */
export const useLiveEvent = (given: ScheduledEvent, onRemoved: () => void): ScheduledEvent => {
  const stored = useClientStore('scheduledEvents', ({ scheduledEvents }) => scheduledEvents[given.id]);
  const count = useClientStore('eventRsvps', ({ counts }) => counts[given.id]?.series);
  const isKnown = stored !== undefined;
  const wasKnown = useRef(isKnown);

  useEffect(() => {
    if (wasKnown.current && !isKnown) {
      onRemoved();
    }

    wasKnown.current = isKnown;
  }, [isKnown, onRemoved]);

  return useMemo(() => {
    const event = stored ?? given;

    return { ...event, user_count: count ?? event.user_count };
  }, [stored, given, count]);
};
