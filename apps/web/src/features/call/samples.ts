import type { ModalSamples } from '@/features/modal-gallery';
import { callModals } from './modals';

export const samples: ModalSamples = {
  title: 'Calls',
  modals: {
    'Hide own camera': () => callModals.hideOwnCamera.open({ onConfirm: () => {} }),
    'Hide own stream': () => callModals.hideOwnStream.open({ onConfirm: () => {} }),
  },
};
