import { ChannelType, Permissions, type Channel, type StageInstance, type VoiceChannelInfo } from '@discord/core';
import { getPermissions } from '@/shared/lib/getPermissions';

/** The line under a voice channel's name. */
export type VoiceSubtitle =
  | { type: 'status'; text: string }
  | { type: 'topic'; text: string }

  /** The user is in there and could set a status. */
  | { type: 'addStatus' };

interface SubtitleOptions {
  info: VoiceChannelInfo | undefined;
  stage: StageInstance | undefined;
  isConnected: boolean;
}

export const canSetStatus = (channelId: string) => getPermissions(channelId).can(Permissions.SetVoiceChannelStatus);

export const getVoiceSubtitle = (
  { id, type }: Channel,
  { info, stage, isConnected }: SubtitleOptions,
): VoiceSubtitle | null => {
  if (type === ChannelType.GuildStageVoice) {
    return stage ? { type: 'topic', text: stage.topic } : null;
  }

  if (type !== ChannelType.GuildVoice) {
    return null;
  }

  if (info?.status) {
    return { type: 'status', text: info.status };
  }

  return isConnected && canSetStatus(id) ? { type: 'addStatus' } : null;
};
