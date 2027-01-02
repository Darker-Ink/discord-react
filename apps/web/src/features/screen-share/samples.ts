import type { ModalSamples } from '@/features/modal-gallery';
import { goLiveModal, screenShareUnavailable } from './lib/shareScreen';

export const samples: ModalSamples = {
  title: 'Screen share',
  modals: {
    'Share your screen in the desktop app': () => goLiveModal.open(),
    'Screen share unavailable': () => screenShareUnavailable.open(),
  },
};
