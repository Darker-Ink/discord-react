import type { ModalSamples } from '@/features/modal-gallery';
import { screenShareUnavailable } from './lib/shareScreen';

export const samples: ModalSamples = {
  title: 'Screen share',
  modals: {
    'Screen share unavailable': () => screenShareUnavailable.open(),
  },
};
