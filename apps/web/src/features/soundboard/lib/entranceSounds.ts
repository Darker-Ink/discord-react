import {
  getEntranceSound,
  getSoundLock,
  hasNitroFeature,
  Permissions,
  type EntranceSound,
  type SoundboardSound,
} from '@discord/core';
import { canUseSoundboard } from '@/features/voice';
import { client } from '@/shared/lib/client';
import { getPermissions } from '@/shared/lib/getPermissions';
import { findEntranceSound } from './findEntranceSound';
import { playOwnSound } from './soundPlayer';

/** The server's sounds come through the gateway, which doesn't say when it has nothing to send. */
const LONGEST_WAIT = 10_000;

const loadSound = async (entrance: EntranceSound): Promise<SoundboardSound | null> => {
  const { sounds } = client.stores;

  const find = () => findEntranceSound(sounds.getState(), entrance);

  if (find()) {
    return find();
  }

  await client.expressions.loadSounds();

  if (entrance.guildId in sounds.getState().sounds) {
    return find();
  }

  return new Promise((resolve) => {
    const stop = () => {
      clearTimeout(timer);
      unsubscribe();
      resolve(find());
    };

    const timer = setTimeout(stop, LONGEST_WAIT);

    const unsubscribe = sounds.subscribe((state) => {
      if (entrance.guildId in state.sounds) {
        stop();
      }
    });
  });
};

const canPlay = (channelId: string, sound: SoundboardSound) => {
  const { selfMute, selfDeaf, isServerMuted, isServerDeafened, ...voice } = client.stores.ownVoice.getState();
  const { user } = client.stores.currentUser.getState();
  const canUseExternal = getPermissions(channelId).can(Permissions.UseExternalSounds);

  return (
    voice.channelId === channelId &&
    !(selfMute || selfDeaf || isServerMuted || isServerDeafened) &&
    getSoundLock(sound, { guildId: voice.guildId, user, canUseExternal }) === null
  );
};

/** Plays the sound that the user picked in the settings, for them and for everyone in the voice channel. */
const playEntrance = async (guildId: string, channelId: string) => {
  const channel = client.stores.channels.getState().channels[channelId];
  const entrance = getEntranceSound(client.stores.userSettings.getState().settings, guildId);
  const hasNitro = hasNitroFeature(client.stores.currentUser.getState().user, 'entranceSounds');

  if (!channel || !entrance || !hasNitro || !canUseSoundboard(channel)) {
    return;
  }

  const sound = await loadSound(entrance);

  if (sound && canPlay(channelId, sound)) {
    playOwnSound(sound);
    await client.expressions.playEntranceSound(channelId);
  }
};

/** Call it once. */
export const startEntranceSounds = () => {
  let wasConnected = false;

  /** Where another device of the user was last. Taking over from it isn't an entrance. */
  let otherDeviceChannelId: string | null = null;

  client.subscribe('VOICE_STATE_UPDATE_BATCH', ({ voice_states: states }) => {
    const { userId, sessionId } = client.stores.ownVoice.getState();
    const other = states.findLast((state) => state.user_id === userId && state.session_id !== sessionId);

    otherDeviceChannelId = other?.channel_id ?? otherDeviceChannelId;
  });

  client.stores.rtcConnections.subscribe(({ voice }) => {
    const isConnected = voice?.state === 'rtc-connected';

    if (isConnected && !wasConnected && voice.guildId) {
      if (otherDeviceChannelId === voice.channelId) {
        otherDeviceChannelId = null;
      } else {
        // Nobody misses it when it doesn't work.
        playEntrance(voice.guildId, voice.channelId).catch(() => undefined);
      }
    }

    wasConnected = isConnected;
  });
};
