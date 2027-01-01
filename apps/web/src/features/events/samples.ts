import { getOccurrenceId } from '@discord/core';
import { sampleChannels, sampleGuild, sampleUsers, type ModalSamples } from '@/features/modal-gallery';
import { client } from '@/shared/lib/client';
import { movieNight, movieStart, picnic, standup, talk } from './lib/sampleEvents';
import type { EventDetails } from './lib/types';
import { eventModals } from './modals';

const formData = {
  guild: { ...sampleGuild, features: ['COMMUNITY' as never] },
  channels: [sampleChannels.voice, sampleChannels.stage],
  inviteChannelId: sampleChannels.general.id,
};

const shared = { creator: sampleUsers.nelly, canManage: true };

const details = {
  movieNight: { ...formData, ...shared, event: movieNight, channel: sampleChannels.voice },
  picnic: { ...formData, ...shared, event: picnic },
  talk: { ...formData, ...shared, event: talk, channel: sampleChannels.stage },
  standup: { ...formData, ...shared, event: standup, channel: sampleChannels.stage },
} satisfies Record<string, EventDetails>;

/** Requests need to know the event's server, so the client has to know the event. It also forgets who was interested. */
const addToClient = (...names: (keyof typeof details)[]) => {
  for (const name of names) {
    client.dispatch('GUILD_SCHEDULED_EVENT_DELETE', details[name].event);
    client.dispatch('GUILD_SCHEDULED_EVENT_CREATE', details[name].event);
  }
};

const openDetails = (name: keyof typeof details) => {
  addToClient(name);

  return eventModals.details.open({ details: details[name] });
};

const openList = () => {
  const names = ['talk', 'standup', 'movieNight', 'picnic'] as const;

  addToClient(...names);

  return eventModals.list.open({ ...formData, events: names.map((name) => details[name]), canCreate: true });
};

const openStart = () => {
  addToClient('standup');

  return eventModals.start.open(details.standup);
};

export const samples: ModalSamples = {
  title: 'Events',
  modals: {
    Events: openList,
    'Events, empty': () => eventModals.list.open({ ...formData, events: [], canCreate: true, onOpenRoles: () => {} }),
    'Create event': () => eventModals.create.open(formData),
    'Edit event': () => eventModals.edit.open(details.picnic),
    'Event details': () => openDetails('picnic'),
    'Event details, series': () => openDetails('movieNight'),
    'Event details, live': () => openDetails('talk'),
    'Event details, soon': () => openDetails('standup'),

    'Start event': openStart,

    'Edit one event of a series': () =>
      eventModals.editOccurrence.open({ event: movieNight, occurrenceId: getOccurrenceId(movieStart) }),

    'Edit all events of a series': () => eventModals.editSeries.open({ onConfirm: () => {} }),
    'Interested in one or all': () => eventModals.rsvp.open({ isInterested: false, onSubmit: () => {} }),
    'Cancel event': () => eventModals.cancel.open({ event: picnic, occurrenceId: null }),
    'Cancel series': () => eventModals.cancel.open({ event: movieNight, occurrenceId: null }),
    'End event': () => eventModals.end.open({ event: talk }),
    'End event when leaving': () => eventModals.endOnLeave.open({ event: talk, onLeave: () => {} }),
  },
};
