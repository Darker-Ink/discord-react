import { createRecurrenceRule, getOccurrenceId, getOccurrences } from '@discord-react/core';
import {
  GuildScheduledEventEntityType,
  GuildScheduledEventPrivacyLevel,
  GuildScheduledEventStatus,
} from 'discord-api-types/v10';
import { sampleChannels, sampleGuild, sampleUsers } from '@/features/modal-gallery';
import { addHours } from './dates';
import type { ScheduledEvent } from './types';

const createStart = (days: number, hour: number) => {
  const start = new Date();

  start.setDate(start.getDate() + days);
  start.setHours(hour, 0, 0, 0);

  return start;
};

const COVER = `data:image/svg+xml,${encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 320" preserveAspectRatio="xMidYMid slice">
    <rect width="800" height="320" fill="#4752c4" />
    <circle cx="640" cy="80" r="130" fill="#e667af" />
    <circle cx="180" cy="300" r="190" fill="#4dab6d" />
  </svg>
`)}`;

const createEvent = (id: string, name: string, start: Date, changes: Partial<ScheduledEvent> = {}) =>
  ({
    id,
    guild_id: sampleGuild.id,
    channel_id: sampleChannels.voice.id,
    creator_id: sampleUsers.nelly.id,
    name,
    description: null,
    scheduled_start_time: start.toISOString(),
    scheduled_end_time: null,
    privacy_level: GuildScheduledEventPrivacyLevel.GuildOnly,
    status: GuildScheduledEventStatus.Scheduled,
    entity_type: GuildScheduledEventEntityType.Voice,
    entity_id: null,
    entity_metadata: null,
    user_count: 3,
    image: null,
    recurrence_rule: null,
    ...changes,
  }) as ScheduledEvent;

export const movieStart = createStart(1, 20);

const movieRule = createRecurrenceRule('weekly', movieStart)!;
const [, secondMovie, thirdMovie] = getOccurrences(movieRule, movieStart, 3);

const createException = (date: Date, isCanceled: boolean) => ({
  event_exception_id: getOccurrenceId(date),
  event_id: '601',
  guild_id: sampleGuild.id,
  scheduled_start_time: isCanceled ? null : addHours(date, 1).toISOString(),
  scheduled_end_time: null,
  is_canceled: isCanceled,
});

export const movieNight = createEvent('601', 'Movie night', movieStart, {
  description: `We watch whatever wins the **poll**. Bring snacks!\nPopcorn is provided by <@${sampleUsers.nelly.id}>.`,
  image: COVER,
  recurrence_rule: movieRule,
  guild_scheduled_event_exceptions: [createException(secondMovie, true), createException(thirdMovie, false)],
});

export const picnic = createEvent('602', 'Picnic in the park', createStart(9, 14), {
  channel_id: null,
  entity_type: GuildScheduledEventEntityType.External,
  entity_metadata: { location: 'Vondelpark, Amsterdam' },
  scheduled_end_time: createStart(9, 17).toISOString(),
  description: 'Weather permitting.',
  user_count: 1,
} as Partial<ScheduledEvent>);

export const talk = createEvent('603', 'Ask the team anything', addHours(new Date(), -0.5), {
  channel_id: sampleChannels.stage.id,
  entity_type: GuildScheduledEventEntityType.StageInstance,
  status: GuildScheduledEventStatus.Active,
  user_count: 24,
} as Partial<ScheduledEvent>);

export const standup = createEvent('604', 'Game jam kickoff', addHours(new Date(), 0.2), {
  channel_id: sampleChannels.stage.id,
  entity_type: GuildScheduledEventEntityType.StageInstance,
  user_count: 8,
} as Partial<ScheduledEvent>);
