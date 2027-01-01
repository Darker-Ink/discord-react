import { ME } from '@discord/core';
import { createSoundLoop } from '@/features/notifications';
import { client } from '@/shared/lib/client';

/** Someone is called in the user's call, and nobody else is in it yet. */
const isCalling = () => {
  const { stores } = client;
  const { channelId } = stores.ownVoice.getState();
  const call = stores.calls.getState().calls[channelId ?? ''];

  if (!call || call.ringing.length === 0) {
    return false;
  }

  const people = Object.values(stores.voiceStates.getState().voiceStates[ME] ?? {});

  return people.filter((person) => person.channel_id === channelId).length < 2;
};

export const startRings = () => {
  const { calls, incomingCalls, ownVoice, voiceStates } = client.stores;
  const ringIncoming = createSoundLoop('incomingRing');
  const ringOutgoing = createSoundLoop('outgoingRing');
  const updateOutgoing = () => ringOutgoing(isCalling());

  incomingCalls.subscribe(({ channelIds }) => ringIncoming(channelIds.length > 0));
  [calls, ownVoice, voiceStates].forEach((store) => store.subscribe(updateOutgoing));
};
