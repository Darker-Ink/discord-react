import {
  ChannelType,
  Permissions,
  type Channel,
  type ScheduledEvent,
  type StageInstance,
  type VoiceChannelInfo,
} from '@discord/core';
import { findActiveEvent } from '@/features/events/lib/findActiveEvent';
import { getPermissions } from '@/shared/lib/getPermissions';

/** The line under a voice channel's name. */
export type VoiceSubtitle =
  | { type: 'status'; text: string }
  | { type: 'topic'; text: string }

  /** An event that goes on in there. */
  | { type: 'event'; text: string }

  /** The user is in there and could set a status. */
  | { type: 'addStatus' };

interface SubtitleOptions {
  info: VoiceChannelInfo | undefined;
  stage: StageInstance | undefined;
  isConnected: boolean;

  /** All of them, from every server. */
  events: Record<string, ScheduledEvent>;
}

export const canSetStatus = (channelId: string) => getPermissions(channelId).can(Permissions.SetVoiceChannelStatus);

export const getVoiceSubtitle = (
  { id, type }: Channel,
  { info, stage, isConnected, events }: SubtitleOptions,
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

  const event = findActiveEvent(events, id);

  if (event) {
    return { type: 'event', text: event.name };
  }

  return isConnected && canSetStatus(id) ? { type: 'addStatus' } : null;
};
