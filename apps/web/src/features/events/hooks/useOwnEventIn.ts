import { findActiveEvent } from '@/features/events/lib/findActiveEvent';
import { canManage } from '@/features/events/lib/openEvents';
import { useClientStore } from '@/shared/hooks/useClientStore';

/** The event that's going on in a channel, if the user can end it. */
export const useOwnEventIn = (channelId: string) => {
  const event = useClientStore('scheduledEvents', ({ scheduledEvents }) => findActiveEvent(scheduledEvents, channelId));

  return event && canManage(event) ? event : null;
};
