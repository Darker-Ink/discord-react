import { ME } from '@discord/core';
import { client } from '@/shared/lib/client';

const { ownVoice, streams, voiceStates } = client.stores;

const isThereSomethingToSee = () => {
  const { channelId, guildId } = ownVoice.getState();

  if (channelId === null) {
    return false;
  }

  const people = Object.values(voiceStates.getState().voiceStates[guildId ?? ME] ?? {});

  return (
    Object.values(streams.getState().streams).some((stream) => stream.channelId === channelId) ||
    people.some((state) => state.channel_id === channelId && state.self_video)
  );
};

/** Nobody touches the computer while they watch a camera or screen in a call. Only the desktop app can keep it on. */
export const startKeepingScreenOn = () => {
  const power = window.desktop?.power;

  if (!power) {
    return;
  }

  let isOn = false;

  const update = () => {
    if (isThereSomethingToSee() !== isOn) {
      isOn = !isOn;
      power.keepScreenOn(isOn);
    }
  };

  [ownVoice, streams, voiceStates].forEach((store) => store.subscribe(update));
};
