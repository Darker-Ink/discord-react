import type { Guild } from '@discord-react/core';
import { Permissions } from '@discord-react/core';
import { useEffect, useMemo } from 'react';
import { canManageEvent } from '@/features/events/lib/eventFormData';
import type { EventDetails, EventFormData, ScheduledEvent } from '@/features/events/lib/types';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import { canInGuild, getChannel, getPerson } from '@/shared/lib/guildData';

/** Loads what the gateway doesn't send: how many people are interested, and whether the user is. */
const useLoadedRsvps = (guildId: string, events: ScheduledEvent[]) => {
  useEffect(() => void client.scheduledEvents.loadOwnRsvps(guildId).catch(() => undefined), [guildId]);

  useEffect(() => {
    for (const event of events) {
      client.scheduledEvents.loadCounts(event).catch(() => undefined);
    }
  }, [events]);
};

/** The events of a server that the user can see, in the order they start. */
export const useServerEvents = (guild: Guild): Omit<EventDetails, keyof EventFormData>[] => {
  const userId = useCurrentUser()?.id ?? '';

  const events = useClientStore('scheduledEvents', ({ scheduledEvents }) => {
    return Object.values(scheduledEvents)
      .filter((event) => event.guild_id === guild.id)
      .toSorted((a, b) => Date.parse(a.scheduled_start_time) - Date.parse(b.scheduled_start_time));
  });

  const counts = useClientStore('eventRsvps', (state) => state.counts);

  useLoadedRsvps(guild.id, events);

  return useMemo(() => {
    return events.flatMap((event) => {
      const channel = getChannel(event.channel_id);

      if (channel && !canInGuild(guild, Permissions.ViewChannel, channel)) {
        return [];
      }

      return [
        {
          event: { ...event, user_count: counts[event.id]?.series ?? event.user_count },
          channel,
          creator: getPerson(event.creator_id, guild.id),
          canManage: canManageEvent(guild, event, channel, userId),
          canConnect: !channel || canInGuild(guild, Permissions.Connect, channel),
        },
      ];
    });
  }, [events, counts, guild, userId]);
};
