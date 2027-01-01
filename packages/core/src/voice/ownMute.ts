import { ChannelType } from 'discord-api-types/v10';
import { Permissions } from '@core/constants';
import type { PermissionReader } from '@core/permissions';
import type { Stores } from '@core/stores';
import { applyInputProfile } from './inputProfile';

/**
 * Without the permission for voice activity, people can only speak while they hold a key. Stages have nobody who could
 * talk over others, so it's always allowed there.
 */
export const canUseVoiceActivity = (stores: Stores, permissions: PermissionReader, channelId: string) => {
  const channel = stores.channels.getState().channels[channelId];

  return channel?.type !== ChannelType.GuildVoice || permissions.canInChannel(channelId, Permissions.UseVAD);
};

/** Whether the user isn't heard because of what they did themselves, or didn't do yet. */
export const isSelfMuted = ({ ownVoice, voiceSettings }: Stores) => {
  const { selfMute, selfDeaf } = ownVoice.getState();

  return selfMute || selfDeaf || !voiceSettings.getState().isMicrophoneReady;
};

/** Whether nobody can hear the user, for what reason ever that this device knows. */
export const isVoiceMuted = (stores: Stores, permissions: PermissionReader) => {
  const { channelId } = stores.ownVoice.getState();
  const { settings } = stores.voiceSettings.getState();

  return (
    isSelfMuted(stores) ||
    (channelId !== null &&
      applyInputProfile(settings).inputMode === 'voice-activity' &&
      !canUseVoiceActivity(stores, permissions, channelId))
  );
};
