import { ScheduledEventStatus } from '@core/constants';
import { keyById, omit } from '@core/lib';
import type { ScheduledEvent } from '@core/types';
import { createEventStore } from './createEventStore';

export interface ScheduledEventsState {
  /** Events of servers that didn't end yet. */
  scheduledEvents: Record<string, ScheduledEvent>;
}

const ENDED = new Set([ScheduledEventStatus.Completed, ScheduledEventStatus.Canceled]);

const setEvent = ({ scheduledEvents }: ScheduledEventsState, event: ScheduledEvent) => ({
  scheduledEvents: ENDED.has(event.status)
    ? omit(scheduledEvents, event.id)
    : { ...scheduledEvents, [event.id]: event },
});

export const createScheduledEventsStore = createEventStore<ScheduledEventsState>({
  initialState: { scheduledEvents: {} },
  handlers: {
    READY: (_state, { guilds }) => ({ scheduledEvents: keyById(guilds.flatMap((guild) => guild.scheduledEvents)) }),

    GUILD_CREATE: (state, guild) => ({
      scheduledEvents: { ...state.scheduledEvents, ...keyById(guild.scheduledEvents) },
    }),

    GUILD_DELETE: ({ scheduledEvents }, { id }) => ({
      scheduledEvents: keyById(Object.values(scheduledEvents).filter((event) => event.guild_id !== id)),
    }),

    GUILD_SCHEDULED_EVENT_CREATE: setEvent,
    GUILD_SCHEDULED_EVENT_UPDATE: setEvent,

    GUILD_SCHEDULED_EVENT_DELETE: ({ scheduledEvents }, { id }) => ({ scheduledEvents: omit(scheduledEvents, id) }),

    LOGOUT: () => ({ scheduledEvents: {} }),
  },
});
