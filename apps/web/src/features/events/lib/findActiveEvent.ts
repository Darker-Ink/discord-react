import { isEventActive } from '@discord/core';
import type { ScheduledEvent } from './types';

/** What goes on in a channel right now. There's only one at a time. */
export const findActiveEvent = (events: Record<string, ScheduledEvent>, channelId: string) => {
  return Object.values(events).find((event) => event.channel_id === channelId && isEventActive(event));
};
