import { ChannelType, ME } from '@discord/core';
import type { NotificationSound } from '@/features/notifications';
import { client } from '@/shared/lib/client';

/** What the user does with their microphone, speakers and camera. */
export const readDevices = () => client.stores.ownVoice.getState();

type Devices = ReturnType<typeof readDevices>;

export const getDeviceSound = (next: Devices, previous: Devices): NotificationSound | null => {
  if (next.selfDeaf !== previous.selfDeaf) {
    return next.selfDeaf ? 'deafen' : 'undeafen';
  }

  if (next.selfMute !== previous.selfMute) {
    return next.selfMute ? 'mute' : 'unmute';
  }

  if (next.selfVideo !== previous.selfVideo && next.channelId !== null && previous.channelId !== null) {
    return next.selfVideo ? 'cameraOn' : 'cameraOff';
  }

  return null;
};

/** How far the connection to the voice server is. */
export const readConnection = () => {
  const { voice } = client.stores.rtcConnections.getState();
  const channel = client.stores.channels.getState().channels[voice?.channelId ?? ''];

  return {
    isStarted: voice !== null && (voice.connectedAt === null || voice.state === 'rtc-connected'),
    isConnected: voice?.state === 'rtc-connected',
    isStage: channel?.type === ChannelType.GuildStageVoice,
  };
};

type Connection = ReturnType<typeof readConnection>;

export const getConnectionSound = (next: Connection, previous: Connection): NotificationSound | null => {
  if (next.isStarted && !previous.isStarted) {
    return next.isStage ? null : 'userJoin';
  }

  return previous.isConnected && !next.isConnected && !previous.isStage ? 'disconnect' : null;
};

/** Someone on the stage wants the user to join them there. */
export const readInvite = () => {
  const { guildId, channelId, userId } = client.stores.ownVoice.getState();
  const state = client.stores.voiceStates.getState().voiceStates[guildId ?? ME]?.[userId ?? ''];

  return state?.channel_id === channelId && !state.suppress && Boolean(state.request_to_speak_timestamp);
};
