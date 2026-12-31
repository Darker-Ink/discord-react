import type { Guild } from '@discord-react/core';
import { Permissions } from '@discord-react/core';
import { useEffect, useMemo, useState } from 'react';
import { fetchInterestedCount, fetchOwnRsvps } from '@/features/events/lib/actions';
import { canManageEvent } from '@/features/events/lib/eventFormData';
import type { EventDetails, EventFormData, EventRsvp, ScheduledEvent } from '@/features/events/lib/types';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { canInGuild, getChannel, getPerson } from '@/shared/lib/guildData';

const useInterestedCounts = (events: ScheduledEvent[]) => {
  const [counts, setCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    for (const event of events) {
      fetchInterestedCount(event)
        .then((count) => setCounts((current) => ({ ...current, [event.id]: count })))
        .catch(() => undefined);
    }
  }, [events]);

  return counts;
};

const useOwnRsvps = (guildId: string) => {
  const [rsvps, setRsvps] = useState<Record<string, EventRsvp>>({});

  useEffect(() => {
    fetchOwnRsvps(guildId)
      .then(setRsvps)
      .catch(() => undefined);
  }, [guildId]);

  return rsvps;
};

/** The events of a server that the user can see, in the order they start. */
export const useServerEvents = (guild: Guild): Omit<EventDetails, keyof EventFormData>[] => {
  const userId = useCurrentUser()?.id ?? '';

  const events = useClientStore('scheduledEvents', ({ scheduledEvents }) => {
    return Object.values(scheduledEvents)
      .filter((event) => event.guild_id === guild.id)
      .toSorted((a, b) => Date.parse(a.scheduled_start_time) - Date.parse(b.scheduled_start_time));
  });

  const counts = useInterestedCounts(events);
  const rsvps = useOwnRsvps(guild.id);

  return useMemo(() => {
    return events.flatMap((event) => {
      const channel = getChannel(event.channel_id);

      if (channel && !canInGuild(guild, Permissions.ViewChannel, channel)) {
        return [];
      }

      return [
        {
          event: { ...event, user_count: counts[event.id] ?? event.user_count },
          channel,
          creator: getPerson(event.creator_id, guild.id),
          rsvp: rsvps[event.id],
          canManage: canManageEvent(guild, event, channel, userId),
          canConnect: !channel || canInGuild(guild, Permissions.Connect, channel),
        },
      ];
    });
  }, [events, counts, rsvps, guild, userId]);
};
