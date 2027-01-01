import { voiceModals } from '@/features/voice/modals';
import { client } from '@/shared/lib/client';

const { ownVoice, voiceStates } = client.stores;

const getOwnState = () => {
  const { guildId, userId } = ownVoice.getState();

  return guildId === null ? undefined : voiceStates.getState().voiceStates[guildId]?.[userId ?? ''];
};

/** Someone who was muted by others can't change that, so they're told why. */
export const toggleMute = () => {
  const state = getOwnState();

  if (state?.suppress) {
    void voiceModals.suppressed.open();
  } else if (state?.mute) {
    void voiceModals.serverMuted.open();
  } else {
    client.voice.toggleSelfMute();
  }
};

export const toggleDeafen = () => {
  if (getOwnState()?.deaf) {
    void voiceModals.serverDeafened.open();
  } else {
    client.voice.toggleSelfDeaf();
  }
};
