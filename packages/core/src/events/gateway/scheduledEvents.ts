import type { EventException, EventUser, ScheduledEvent } from '@core/types';

type EventUserChange = EventUser & { guild_id: string };

export interface ScheduledEventEvents {
  GUILD_SCHEDULED_EVENT_UPDATE: ScheduledEvent;

  /** The answer replaces the one they had. */
  GUILD_SCHEDULED_EVENT_USER_ADD: EventUserChange;

  GUILD_SCHEDULED_EVENT_USER_REMOVE: EventUserChange;

  GUILD_SCHEDULED_EVENT_EXCEPTION_CREATE: EventException;
  GUILD_SCHEDULED_EVENT_EXCEPTION_UPDATE: EventException;
  GUILD_SCHEDULED_EVENT_EXCEPTION_DELETE: EventException;

  /** A series happens at other times now, so what was changed is gone. */
  GUILD_SCHEDULED_EVENT_EXCEPTIONS_DELETE: { guild_id: string; event_id: string };
}
