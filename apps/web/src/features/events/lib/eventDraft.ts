import { type RecurrenceRule, createRecurrenceRule, getRepeat } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  GuildScheduledEventEntityType,
  GuildScheduledEventPrivacyLevel,
  GuildScheduledEventStatus,
} from 'discord-api-types/v10';
import { addHours } from './dates';
import type { ScheduledEvent } from './types';

export const EVENT_FORM_KEY = 'event-form';

/** What the preview of an event has that doesn't exist yet. */
export const NEW_EVENT_ID = '-1';

/** What's filled in while creating or editing an event. */
export interface EventDraft {
  entityType: GuildScheduledEventEntityType | null;
  channelId: string | null;
  location: string;
  name: string;
  description: string;
  start: Date;
  end: Date | null;
  recurrenceRule: RecurrenceRule | null;

  /** A data URI for a new cover image, or the hash of the one the event has. */
  image: string | null;
}

export type DraftChange = Partial<EventDraft>;

const { External } = GuildScheduledEventEntityType;

/** The full hour closest to an hour from now. */
const getDefaultStart = () => {
  const start = addHours(new Date(), 1);

  start.setHours(start.getHours() + Math.round(start.getMinutes() / 60), 0, 0, 0);

  return start;
};

export const createDraft = (event?: ScheduledEvent): EventDraft => ({
  entityType: event?.entity_type ?? null,
  channelId: event?.channel_id ?? null,
  location: event?.entity_metadata?.location ?? '',
  name: event?.name ?? '',
  description: event?.description ?? '',
  start: event ? new Date(event.scheduled_start_time) : getDefaultStart(),
  end: event?.scheduled_end_time ? new Date(event.scheduled_end_time) : null,
  recurrenceRule: event?.recurrence_rule ?? null,
  image: event?.image ?? null,
});

/** Only events outside of Discord need an end. */
export const changeEntityType = (
  draft: EventDraft,
  entityType: GuildScheduledEventEntityType,
  channelId: string | null,
): DraftChange => ({
  entityType,
  channelId,
  end: entityType === External ? addHours(draft.start, 2) : null,
  location: entityType === External ? draft.location : '',
});

/** Keeps the end after the start and the days it repeats on with the day it starts on. */
export const changeStart = (draft: EventDraft, start: Date): DraftChange => ({
  start,
  end: draft.end && draft.end < start ? addHours(start, 1) : draft.end,
  recurrenceRule: createRecurrenceRule(getRepeat(draft.recurrenceRule, draft.start), start),
});

export const isLocationReady = ({ entityType, channelId, location }: EventDraft) => {
  return entityType === External ? !!location.trim() : !!entityType && !!channelId;
};

/** The start isn't checked while editing, since the event can have started already. */
export const getScheduleError = ({ entityType, start, end }: EventDraft, isEditing: boolean) => {
  const now = new Date();

  if (entityType === External && !end) {
    return intl.string(t.GUILD_EVENT_END_DATE_REQUIRED);
  }

  if (!isEditing && start < now) {
    return intl.string(t.GUILD_EVENT_PAST_START_DATE);
  }

  if (end && end < start) {
    return intl.string(t.GUILD_EVENT_END_DATE_BEFORE_START_DATE);
  }

  if (end && end < now) {
    return intl.string(t.GUILD_EVENT_PAST_END_DATE_1);
  }

  return undefined;
};

export const isSameDraft = (a: EventDraft, b: EventDraft) => JSON.stringify(a) === JSON.stringify(b);

export const hasScheduleChanged = (a: EventDraft, b: EventDraft) => {
  const getScheduleOf = ({ start, end, recurrenceRule }: EventDraft) => JSON.stringify([start, end, recurrenceRule]);

  return getScheduleOf(a) !== getScheduleOf(b);
};

const isNewImage = (image: string | null) => image?.startsWith('data:');

/** What's left out keeps what the event has. */
export const toEventBody = (draft: EventDraft, isNew: boolean) => {
  const isExternal = draft.entityType === External;

  return {
    name: draft.name,
    description: draft.description,

    image: isNewImage(draft.image) ? draft.image : draft.image === null && !isNew ? null : undefined,
    privacy_level: GuildScheduledEventPrivacyLevel.GuildOnly,
    scheduled_start_time: draft.start.toISOString(),
    scheduled_end_time: draft.end?.toISOString() ?? null,

    // It can't be saved before they picked one.
    entity_type: draft.entityType!,

    channel_id: isExternal ? null : draft.channelId,
    entity_metadata: isExternal ? { location: draft.location } : isNew ? undefined : null,
    recurrence_rule: draft.recurrenceRule,
  };
};

/** The event as it will look once it's saved. */
export const toPreviewEvent = (draft: EventDraft, guildId: string, event?: ScheduledEvent) =>
  ({
    ...event,
    ...toEventBody(draft, !event),
    id: event?.id ?? NEW_EVENT_ID,
    guild_id: guildId,
    status: event?.status ?? GuildScheduledEventStatus.Scheduled,
    image: draft.image,
  }) as ScheduledEvent;
