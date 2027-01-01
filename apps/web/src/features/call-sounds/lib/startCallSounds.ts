import { client } from '@/shared/lib/client';
import { getPeopleSound, readPeople } from './channelPeople';
import { getConnectionSound, getDeviceSound, readConnection, readDevices, readInvite } from './ownState';
import { startRings } from './rings';
import { watchSound } from './watchSound';

/** Someone else moved the user when they're in a channel that they didn't choose. */
const startMoveSound = () => {
  let chosenId: string | null = null;

  client.subscribe('VOICE_CHANNEL_SELECT', ({ channelId }) => {
    chosenId = channelId;
  });

  watchSound(
    ['ownVoice'],
    () => client.stores.ownVoice.getState().channelId,
    (next, previous) => {
      const isMoved = next !== null && previous !== null && next !== previous && next !== chosenId;

      chosenId = null;

      return isMoved ? 'userMoved' : null;
    },
  );
};

/** What the user hears about their voice channel or call. Call it once. */
export const startCallSounds = () => {
  startRings();
  startMoveSound();
  watchSound(['ownVoice'], readDevices, getDeviceSound);
  watchSound(['rtcConnections'], readConnection, getConnectionSound);
  watchSound(['ownVoice', 'voiceStates', 'streams'], readPeople, getPeopleSound);

  watchSound(['ownVoice', 'voiceStates'], readInvite, (isInvited, was) =>
    isInvited && !was ? 'invitedToSpeak' : null,
  );
};
