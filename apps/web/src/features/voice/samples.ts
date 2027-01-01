import type { Channel } from '@discord/core';
import { sampleChannels, sampleUsers, type ModalSamples } from '@/features/modal-gallery';
import { voiceModals } from './modals';

const headset = { name: 'Soup Headset 3000', inputDeviceId: '1', outputDeviceId: '2' };

const { voice } = sampleChannels;

const log = () => {};

const openBlockedPeople = (blockedIds: string[], ignoredIds: string[] = []) => {
  return voiceModals.blockedPeople.open({ channel: voice as Channel, blockedIds, ignoredIds, onJoin: log });
};

export const samples: ModalSamples = {
  title: 'Voice',
  modals: {
    'Switch voice channel': () => voiceModals.switchChannel.open({ channel: voice as Channel, onConfirm: log }),
    'Someone you blocked is there': () => openBlockedPeople([sampleUsers.nelly.id]),
    'People you blocked and ignored are there': () => openBlockedPeople([sampleUsers.nelly.id], [sampleUsers.phibi.id]),
    'Camera preview': () => voiceModals.cameraPreview.open({ onConfirm: log }),
    'Unsupported browser': () => voiceModals.voiceUnsupported.open(),
    'Camera unavailable': () => voiceModals.cameraUnavailable.open(),
    'Stream is full': () => voiceModals.streamFull.open(),
    'Stream privacy code': () => voiceModals.streamPrivacyCode.open({ streamKey: 'call:1:2' }),
    'New headset': () => voiceModals.newDevice.open(headset),
    'New microphone': () => voiceModals.newDevice.open({ name: headset.name, inputDeviceId: '1' }),
    'New speakers': () => voiceModals.newDevice.open({ name: headset.name, outputDeviceId: '2' }),
  },
};
