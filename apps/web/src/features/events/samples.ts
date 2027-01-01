import { getOccurrenceId } from '@discord-react/core';
import { sampleChannels, sampleGuild, sampleUsers, type ModalSamples } from '@/features/modal-gallery';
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
      eventModals.editOccurrence.open({ event: movieNight, occurrenceId: getOccurrenceId(movieStart) }),

    'Edit all events of a series': () => eventModals.editSeries.open({ onConfirm: () => {} }),
    'Interested in one or all': () => eventModals.rsvp.open({ isInterested: false, onSubmit: () => {} }),
    'Cancel event': () => eventModals.cancel.open({ event: picnic, occurrenceId: null }),
    'Cancel series': () => eventModals.cancel.open({ event: movieNight, occurrenceId: null }),
    'End event': () => eventModals.end.open({ event: talk }),
    'End event when leaving': () => eventModals.endOnLeave.open({ event: talk, onLeave: () => {} }),
  },
};
