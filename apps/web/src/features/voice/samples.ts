import type { ModalSamples } from '@/features/modal-gallery';
import { voiceModals } from './modals';

const headset = { name: 'Soup Headset 3000', inputDeviceId: '1', outputDeviceId: '2' };

export const samples: ModalSamples = {
  title: 'Voice',
  modals: {
    'Unsupported browser': () => voiceModals.voiceUnsupported.open(),
    'Stream is full': () => voiceModals.streamFull.open(),
    'Stream privacy code': () => voiceModals.streamPrivacyCode.open({ streamKey: 'call:1:2' }),
    'New headset': () => voiceModals.newDevice.open(headset),
    'New microphone': () => voiceModals.newDevice.open({ name: headset.name, inputDeviceId: '1' }),
    'New speakers': () => voiceModals.newDevice.open({ name: headset.name, outputDeviceId: '2' }),
  },
};
