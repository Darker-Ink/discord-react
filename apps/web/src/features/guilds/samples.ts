import { sampleGuild, type ModalSamples } from '@/features/modal-gallery';
import { guildModals } from './modals';

export const samples: ModalSamples = {
  title: 'Servers',
  modals: {
    'Leave server': () => guildModals.leaveGuild.open({ guild: sampleGuild }),
  },
};
