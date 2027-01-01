import { intl, t } from '@discord/i18n';
import { ChannelType, PermissionFlagsBits } from 'discord-api-types/v10';
import type { ChannelSummary } from '@/shared/lib/channels';
import { getEveryonePermissions } from './permissions';

/** What finishes a task. */
export enum TaskAction {
  View = 0,
  Chat = 1,
}

export interface TaskEmoji {
  id: string | null;
  name: string;
  animated?: boolean;
}

/** Something new members are asked to do first. */
export interface NewMemberTask {
  channel_id: string;
  action_type: TaskAction;
  title: string;
  description: string;
  emoji: TaskEmoji | null;

  /** A URL, or a data URI for a new one. */
  icon: string | null;
}

export const MIN_TASK_LENGTH = 7;
export const MAX_TASK_LENGTH = 60;

const TASK_CHANNEL_TYPES = new Set([
  ChannelType.GuildText,
  ChannelType.GuildAnnouncement,
  ChannelType.GuildForum,
  ChannelType.GuildMedia,
]);

const { SendMessages, SendMessagesInThreads, ViewChannel } = PermissionFlagsBits;

const hasThreadsOnly = ({ type }: ChannelSummary) => type === ChannelType.GuildForum || type === ChannelType.GuildMedia;

/** Whether every member can do this in the channel. */
export const canEveryoneDo = (action: TaskAction, channel: ChannelSummary, guildId: string, permissions: string) => {
  const granted = getEveryonePermissions(channel, guildId, permissions);

  if (action === TaskAction.View) {
    return (granted & ViewChannel) !== 0n;
  }

  const chat = hasThreadsOnly(channel) ? SendMessages | SendMessagesInThreads : SendMessages;

  return (granted & chat) !== 0n;
};

export const canHaveTask = (channel: ChannelSummary, guildId: string, permissions: string) => {
  return TASK_CHANNEL_TYPES.has(channel.type) && canEveryoneDo(TaskAction.View, channel, guildId, permissions);
};

export const describeChatting = (channel?: ChannelSummary) => {
  switch (channel?.type) {
    case ChannelType.GuildMedia:
      return intl.string(t.GUILD_SETTINGS_ONBOARDING_ACTION_TALK_IN_MEDIA_CHANNEL);

    case ChannelType.GuildForum:
      return intl.string(t.GUILD_SETTINGS_ONBOARDING_ACTION_TALK_IN_FORUM);

    default:
      return intl.string(t.GUILD_SETTINGS_ONBOARDING_ACTION_TALK);
  }
};
