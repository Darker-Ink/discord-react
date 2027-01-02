import type { Guild } from '@discord/core';
import { sampleGuild, sampleRoles, type ModalSamples } from '@/features/modal-gallery';
import { previewModals } from './modals';

const guild = { ...sampleGuild, roles: sampleRoles } as unknown as Guild;

export const samples: ModalSamples = {
  title: 'Joining',

  modals: {
    'Take back a request': () => previewModals.withdrawRequest.open({ guildId: guild.id }),
    'Welcome, request accepted': () => previewModals.welcome.open({ guild }),
  },
};
