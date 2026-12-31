import type { ModalSamples } from '@/features/modal-gallery';
import { guildModals } from './modals';

const guild = { id: '1', name: 'Wumpus Hideout' };

export const samples: ModalSamples = {
  title: 'Servers',
  modals: {
    'Leave server': () => guildModals.leaveGuild.open({ guild }),
  },
};
