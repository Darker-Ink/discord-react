import type { ModalSamples } from '@/features/modal-gallery';
import { openSettings } from './lib/openSettings';

export const samples: ModalSamples = {
  title: 'Settings',
  modals: {
    'User settings': () => openSettings(),
    Appearance: () => openSettings('appearance_panel'),
    Accessibility: () => openSettings('accessibility_panel'),
    Extras: () => openSettings('client_extras_panel'),
    Developer: () => openSettings('developer_panel'),
  },
};
