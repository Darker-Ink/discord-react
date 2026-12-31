import {
  GuildScheduledEventEntityType,
  GuildScheduledEventStatus,
  type APIGuildScheduledEventUser,
  type APIInvite,
} from 'discord-api-types/v10';
import { startStage } from '@/features/stages/lib/actions';
import { request } from '@/shared/lib/request';
import { toEventBody, type EventDraft } from './eventDraft';
import { findException, getPlannedSchedule, type Schedule } from './occurrences';
import { groupAnswers, hasOccurrenceAnswer } from './rsvp';
import { getDateFromId } from './snowflakes';
import type { EventException, EventRsvp, ScheduledEvent } from './types';

type EventReference = Pick<ScheduledEvent, 'id' | 'guild_id'>;

const SEVEN_DAYS = 7 * 24 * 60 * 60;

const INTERESTED = 1;
const NOT_INTERESTED = 0;

const getPath = ({ guild_id, id }: EventReference) => `/guilds/${guild_id}/scheduled-events/${id}` as const;

const setStatus = (event: EventReference, status: GuildScheduledEventStatus) => {
  return request('PATCH', getPath(event), { body: { status } });
};

export const createEvent = (guildId: string, draft: EventDraft) => {
  return request<ScheduledEvent>('POST', `/guilds/${guildId}/scheduled-events`, { body: toEventBody(draft) });
};

export const updateEvent = (event: EventReference, draft: EventDraft) => {
  return request<ScheduledEvent>('PATCH', getPath(event), { body: toEventBody(draft) });
};

/** Starting an event in a stage channel also opens the stage. */
export const startEvent = (event: ScheduledEvent, notifyEveryone: boolean) => {
  if (event.entity_type !== GuildScheduledEventEntityType.StageInstance) {
    return setStatus(event, GuildScheduledEventStatus.Active);
  }

  return startStage({ channelId: event.channel_id, topic: event.name, notifyEveryone, eventId: event.id });
};

export const endEvent = (event: EventReference) => setStatus(event, GuildScheduledEventStatus.Completed);

export const cancelEvent = (event: EventReference) => request('DELETE', getPath(event));

type ExceptionTimes = Pick<EventException, 'scheduled_start_time' | 'scheduled_end_time'>;

const saveException = (event: ScheduledEvent, occurrenceId: string, times: ExceptionTimes, isCanceled: boolean) => {
  const body = { ...times, is_canceled: isCanceled };

  if (findException(event, occurrenceId)) {
    return request('PATCH', `${getPath(event)}/exceptions/${occurrenceId}`, { body });
  }

  return request('POST', `${getPath(event)}/exceptions`, {
    body: { ...body, original_scheduled_start_time: getDateFromId(occurrenceId).toISOString() },
  });
};

const deleteException = (event: ScheduledEvent, occurrenceId: string) => {
  return request('DELETE', `${getPath(event)}/exceptions/${occurrenceId}`);
};

const getExceptionTimes = (event: ScheduledEvent, occurrenceId: string): ExceptionTimes => {
  const exception = findException(event, occurrenceId);

  return {
    scheduled_start_time: exception?.scheduled_start_time ?? null,
    scheduled_end_time: exception?.scheduled_end_time ?? null,
  };
};

/** Null when it's the time the series has. */
const getChangedTime = (time: Date | null, planned: Date | null) => {
  return time && time.getTime() !== planned?.getTime() ? time.toISOString() : null;
};

/** Moves one event of a series. */
export const updateOccurrence = async (event: ScheduledEvent, occurrenceId: string, { start, end }: Schedule) => {
  const planned = getPlannedSchedule(event, occurrenceId);
  const exception = findException(event, occurrenceId);

  const times = {
    scheduled_start_time: getChangedTime(start, planned.start),
    scheduled_end_time: getChangedTime(end, planned.end),
  };

  if (!times.scheduled_start_time && !times.scheduled_end_time) {
    return exception && deleteException(event, occurrenceId);
  }

  return saveException(event, occurrenceId, times, exception?.is_canceled ?? false);
};

export const cancelOccurrence = (event: ScheduledEvent, occurrenceId: string) => {
  return saveException(event, occurrenceId, getExceptionTimes(event, occurrenceId), true);
};

export const restoreOccurrence = (event: ScheduledEvent, occurrenceId: string) => {
  const times = getExceptionTimes(event, occurrenceId);

  if (!times.scheduled_start_time && !times.scheduled_end_time) {
    return deleteException(event, occurrenceId);
  }

  return saveException(event, occurrenceId, times, false);
};

/** Switches between interested and not interested. Without an occurrence it's for the whole series. */
export const toggleRsvp = (event: EventReference, rsvp: EventRsvp, occurrenceId: string | null) => {
  const path = `${getPath(event)}${occurrenceId ? (`/${occurrenceId}` as const) : ''}/users/@me` as const;
  const hasAnswer = occurrenceId ? hasOccurrenceAnswer(rsvp, occurrenceId) : rsvp.series;

  if (hasAnswer) {
    return request('DELETE', path);
  }

  return request('PUT', path, { body: { response: rsvp.series ? NOT_INTERESTED : INTERESTED } });
};

export const getInterestedUsers = async (event: EventReference) => {
  const response = await request<{ users: APIGuildScheduledEventUser[] }>('GET', `${getPath(event)}/users`, {
    query: { limit: 100, with_member: true },
  });

  return response?.users ?? [];
};

export const createEventInvite = (channelId: string) => {
  return request<APIInvite>('POST', `/channels/${channelId}/invites`, { body: { max_age: SEVEN_DAYS, max_uses: 0 } });
};

interface EventAnswer {
  guild_scheduled_event_id: string;

  /** For one event of a series. */
  guild_scheduled_event_exception_id?: string | null;

  response?: number;
}

/** The user's own answers in a server, by the event. */
export const fetchOwnRsvps = async (guildId: string) => {
  const answers = await request<EventAnswer[] | undefined>('GET', '/users/@me/scheduled-events', {
    query: { guild_ids: guildId },
  });

  return groupAnswers(
    (answers ?? []).map((answer) => ({
      eventId: answer.guild_scheduled_event_id,
      occurrenceId: answer.guild_scheduled_event_exception_id ?? null,
      isInterested: answer.response !== NOT_INTERESTED,
    })),
  );
};

/** How many people are interested. The gateway doesn't send it. */
export const fetchInterestedCount = async (event: EventReference) => {
  const counts = await request<{ guild_scheduled_event_count?: number } | undefined>(
    'GET',
    `${getPath(event)}/users/counts`,
  );

  return counts?.guild_scheduled_event_count ?? 0;
};
