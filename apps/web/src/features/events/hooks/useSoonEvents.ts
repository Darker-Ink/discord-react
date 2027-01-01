import { isEventActive, type Channel } from '@discord/core';
import { GuildScheduledEventStatus } from 'discord-api-types/v10';
import { useDismissedPrompts } from '@/features/events/lib/dismissedPrompts';
import { canStart } from '@/features/events/lib/eventTime';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useNow } from './useNow';

/** What's about to start in a channel, and what should have started already. Nothing while another event goes on. */
export const useSoonEvents = ({ id }: Channel) => {
  const now = useNow();
  const dismissed = useDismissedPrompts();

  const events = useClientStore('scheduledEvents', ({ scheduledEvents }) => {
    return Object.values(scheduledEvents).filter((event) => event.channel_id === id);
  });

  if (events.some(isEventActive)) {
    return [];
  }

  return events.filter((event) => {
    return event.status === GuildScheduledEventStatus.Scheduled && canStart(event, now) && !dismissed[event.id];
  });
};
