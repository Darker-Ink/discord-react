import { ChannelType } from 'discord-api-types/v10';
import { ME, Permissions } from '@core/constants';
import type { PermissionReader } from '@core/permissions';
import type { Stores } from '@core/stores';
import type { Channel } from '@core/types';

/** Why the user can't join. */
export type JoinProblem = 'full' | 'no-permission';

const getPeople = (stores: Stores, { id, guild_id: guildId = ME }: Channel) => {
  const states = stores.voiceStates.getState().voiceStates[guildId] ?? {};

  return Object.values(states).filter(({ channel_id: channelId }) => channelId === id);
};

/** Fewer people fit in once someone has their camera on. */
const isVideoFull = (stores: Stores, channel: Channel, canMove: boolean) => {
  const guild = stores.guilds.getState().guilds[channel.guild_id ?? ''];
  const people = getPeople(stores, channel);
  const isStage = channel.type === ChannelType.GuildStageVoice;

  const hasVideo = people.some(({ self_video: isOnCamera, self_stream: isStreaming }) => {
    return isOnCamera || (isStage && isStreaming);
  });

  const limit = (isStage ? guild?.max_stage_video_channel_users : guild?.max_video_channel_users) ?? 0;

  // One place is kept for moderators.
  return hasVideo && limit > 0 && people.length >= limit + (canMove && !isStage ? 1 : 0);
};

export const isVoiceChannelFull = (stores: Stores, permissions: PermissionReader, channel: Channel) => {
  const limit = channel.user_limit ?? 0;
  const canMove = permissions.canInChannel(channel.id, Permissions.MoveMembers | Permissions.Connect);

  return (
    channel.guild_id !== undefined &&
    (isVideoFull(stores, channel, canMove) || (limit > 0 && !canMove && getPeople(stores, channel).length >= limit))
  );
};

/** Null when the user can join, or is in the channel already. */
export const getJoinProblem = (stores: Stores, permissions: PermissionReader, channel: Channel): JoinProblem | null => {
  const userId = stores.ownVoice.getState().userId ?? '';

  if (getPeople(stores, channel).some(({ user_id: id }) => id === userId)) {
    return null;
  }

  if (!permissions.canInChannel(channel.id, Permissions.ViewChannel | Permissions.Connect)) {
    return 'no-permission';
  }

  return isVoiceChannelFull(stores, permissions, channel) ? 'full' : null;
};

/** Whether the user can turn on their camera or share their screen in a channel or call. */
export const canShareVideo = (stores: Stores, permissions: PermissionReader, channel: Channel) => {
  const guild = stores.guilds.getState().guilds[channel.guild_id ?? ''];

  if (channel.guild_id === undefined) {
    return true;
  }

  return (
    guild !== undefined &&
    guild.afk_channel_id !== channel.id &&
    permissions.canInChannel(channel.id, Permissions.Connect | Permissions.Stream) &&
    (channel.type !== ChannelType.GuildStageVoice || (guild.max_stage_video_channel_users ?? 0) > 0)
  );
};

/** Whether others could hear the user. In a stage it depends on who's a speaker, and that's in their voice state. */
export const canSpeak = (stores: Stores, permissions: PermissionReader, channel: Channel) => {
  const { channelId, isServerMuted } = stores.ownVoice.getState();
  const isStage = channel.type === ChannelType.GuildStageVoice;

  if (channel.guild_id === undefined) {
    return true;
  }

  return (
    !(channelId === channel.id && isServerMuted) && (isStage || permissions.canInChannel(channel.id, Permissions.Speak))
  );
};

/** The region of a voice server, from its address. Null when it isn't in there. */
export const getVoiceRegion = (hostname: string | null) => /^(\D+)\d/.exec(hostname ?? '')?.[1] ?? null;
