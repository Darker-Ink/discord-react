import type { ModalSamples } from '@/features/modal-gallery';
import { callConfirm } from './lib/startCall';

export const samples: ModalSamples = {
  title: 'Direct calls',
  modals: {
    'Start a call': () => callConfirm.open({ onConfirm: () => {} }),
  },
};
