import {
  GuildScheduledEventEntityType,
  GuildScheduledEventPrivacyLevel,
  GuildScheduledEventStatus,
} from 'discord-api-types/v10';
import { sampleChannels, sampleGuild, sampleUsers, type ModalSamples } from '@/features/modal-gallery';
import { addHours } from './lib/dates';
import { createRecurrenceRule, getOccurrences } from './lib/recurrence';
import { createIdFromDate } from './lib/snowflakes';
import type { EventDetails, ScheduledEvent } from './lib/types';
import { eventModals } from './modals';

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

const movieStart = createStart(1, 20);
const movieRule = createRecurrenceRule('weekly', movieStart)!;
const [, secondMovie, thirdMovie] = getOccurrences(movieRule, movieStart, 3);

const createException = (date: Date, isCanceled: boolean) => ({
  event_exception_id: createIdFromDate(date),
  event_id: '601',
  guild_id: sampleGuild.id,
  scheduled_start_time: isCanceled ? null : addHours(date, 1).toISOString(),
  scheduled_end_time: null,
  is_canceled: isCanceled,
});

const movieNight = createEvent('601', 'Movie night', movieStart, {
  description: 'We watch whatever wins the **poll**. Bring snacks!\nPopcorn is provided by <@101>.',
  image: COVER,
  recurrence_rule: movieRule,
  guild_scheduled_event_exceptions: [createException(secondMovie, true), createException(thirdMovie, false)],
});

const picnic = createEvent('602', 'Picnic in the park', createStart(9, 14), {
  channel_id: null,
  entity_type: GuildScheduledEventEntityType.External,
  entity_metadata: { location: 'Vondelpark, Amsterdam' },
  scheduled_end_time: createStart(9, 17).toISOString(),
  description: 'Weather permitting.',
  user_count: 1,
} as Partial<ScheduledEvent>);

const talk = createEvent('603', 'Ask the team anything', addHours(new Date(), -0.5), {
  channel_id: sampleChannels.stage.id,
  entity_type: GuildScheduledEventEntityType.StageInstance,
  status: GuildScheduledEventStatus.Active,
  user_count: 24,
} as Partial<ScheduledEvent>);

const standup = createEvent('604', 'Game jam kickoff', addHours(new Date(), 0.2), {
  channel_id: sampleChannels.stage.id,
  entity_type: GuildScheduledEventEntityType.StageInstance,
  user_count: 8,
} as Partial<ScheduledEvent>);

const formData = {
  guild: { ...sampleGuild, features: ['COMMUNITY' as never] },
  channels: [sampleChannels.voice, sampleChannels.stage],
  inviteChannelId: sampleChannels.general.id,
};

const shared = { creator: sampleUsers.nelly, canManage: true };

const details = {
  movieNight: { ...formData, ...shared, event: movieNight, channel: sampleChannels.voice },
  picnic: { ...formData, ...shared, event: picnic, rsvp: { series: true, occurrences: {} } },
  talk: { ...formData, ...shared, event: talk, channel: sampleChannels.stage },
  standup: { ...formData, ...shared, event: standup, channel: sampleChannels.stage, isNew: true },
} satisfies Record<string, EventDetails>;

export const samples: ModalSamples = {
  title: 'Events',
  modals: {
    Events: () => eventModals.list.open({ ...formData, events: Object.values(details).toReversed(), canCreate: true }),
    'Events, empty': () => eventModals.list.open({ ...formData, events: [], canCreate: true, onOpenRoles: () => {} }),
    'Create event': () => eventModals.create.open(formData),
    'Edit event': () => eventModals.edit.open(details.picnic),
    'Event details': () => eventModals.details.open({ details: details.picnic }),
    'Event details, series': () => eventModals.details.open({ details: details.movieNight }),

    'Event details, interested': () =>
      eventModals.details.open({
        details: details.movieNight,
        initialTab: 'interested',
        interestedUsers: [sampleUsers.nelly, sampleUsers.phibi, sampleUsers.cap],
      }),

    'Start event': () => eventModals.start.open(details.standup),

    'Edit one event of a series': () =>
      eventModals.editOccurrence.open({ event: movieNight, occurrenceId: createIdFromDate(movieStart) }),

    'Edit all events of a series': () => eventModals.editSeries.open({ onConfirm: () => {} }),
    'Interested in one or all': () => eventModals.rsvp.open({ isInterested: false, onSubmit: () => {} }),
    'Cancel event': () => eventModals.cancel.open({ event: picnic, occurrenceId: null }),
    'Cancel series': () => eventModals.cancel.open({ event: movieNight, occurrenceId: null }),
    'End event': () => eventModals.end.open({ event: talk }),
    'End event when leaving': () => eventModals.endOnLeave.open({ event: talk, onLeave: () => {} }),
  },
};
