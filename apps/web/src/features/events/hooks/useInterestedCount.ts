import { getInterestedCount } from '@discord/core';
import { useEffect } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { NEW_EVENT_ID } from '@/features/events/lib/eventDraft';
import type { ScheduledEvent } from '@/features/events/lib/types';

/** How many people are interested in an event, or in one of a series. It's 0 until it's loaded. */
export const useInterestedCount = ({ id, guild_id: guildId }: ScheduledEvent, occurrenceId: string | null) => {
  const counts = useClientStore('eventRsvps', (state) => state.counts[id]);

  useEffect(() => {
    if (id === NEW_EVENT_ID) {
      return;
    }

    const occurrenceIds = occurrenceId ? [occurrenceId] : [];

    client.scheduledEvents.loadCounts({ id, guild_id: guildId }, occurrenceIds).catch(() => undefined);
  }, [id, guildId, occurrenceId]);

  return counts ? getInterestedCount(counts, occurrenceId) : 0;
};
