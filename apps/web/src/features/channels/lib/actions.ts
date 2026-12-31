import type {
  APIChannel,
  APIGuildForumDefaultReactionEmoji,
  APIGuildForumTag,
  APIOverwrite,
  ChannelType,
} from 'discord-api-types/v10';
import type { ChannelSummary } from '@/shared/lib/channels';
import { request } from '@/shared/lib/request';
import { findOverwrite, getAccessPermissions } from './permissions';

export interface NewChannel {
  name: string;
  type: ChannelType;
  parent_id?: string;
  permission_overwrites: APIOverwrite[];
  bitrate?: number;
  user_limit?: number;
}

export const createChannel = (guildId: string, channel: NewChannel) => {
  return request<APIChannel>('POST', `/guilds/${guildId}/channels`, { body: channel });
};

export const deleteChannel = (channelId: string) => request('DELETE', `/channels/${channelId}`);

/** A post's first message has the same id as the post. */
export const deletePostMessage = (postId: string) => request('DELETE', `/channels/${postId}/messages/${postId}`);

/** Gives a channel the permissions of its category. */
export const syncPermissions = (channelId: string, overwrites: APIOverwrite[]) => {
  return request('PATCH', `/channels/${channelId}`, { body: { permission_overwrites: overwrites } });
};

export const setVoiceStatus = (channelId: string, status: string) => {
  return request('PUT', `/channels/${channelId}/voice-status`, { body: { status } });
};

/** Posts of the followed channel show up in the one with the webhook. */
export const followChannel = (channelId: string, webhookChannelId: string) => {
  return request('POST', `/channels/${channelId}/followers`, { body: { webhook_channel_id: webhookChannelId } });
};

export const setDefaultReaction = (channelId: string, emoji: APIGuildForumDefaultReactionEmoji | null) => {
  return request('PATCH', `/channels/${channelId}`, { body: { default_reaction_emoji: emoji } });
};

type NewForumTag = Omit<APIGuildForumTag, 'id'>;

export const createForumTag = (channelId: string, tag: NewForumTag) => {
  return request('POST', `/channels/${channelId}/tags`, { body: tag });
};

export const updateForumTag = (channelId: string, tagId: string, tag: NewForumTag) => {
  return request('PUT', `/channels/${channelId}/tags/${tagId}`, { body: tag });
};

export const deleteForumTag = (channelId: string, tagId: string) => {
  return request('DELETE', `/channels/${channelId}/tags/${tagId}`);
};

export const setPermissionOverwrite = (channelId: string, { id, type, allow, deny }: APIOverwrite) => {
  return request('PUT', `/channels/${channelId}/permissions/${id}`, { body: { id, type, allow, deny } });
};

export const deletePermissionOverwrite = (channelId: string, overwriteId: string) => {
  return request('DELETE', `/channels/${channelId}/permissions/${overwriteId}`);
};

/** Gives @everyone back what keeps a channel private, so that the server's own permissions count again. */
export const makeChannelPublic = async (channel: ChannelSummary) => {
  const overwrite = channel.guild_id && findOverwrite(channel, channel.guild_id);

  if (!overwrite) {
    return;
  }

  const access = getAccessPermissions(channel.type);

  await setPermissionOverwrite(channel.id, {
    ...overwrite,
    allow: String(BigInt(overwrite.allow) & ~access),
    deny: String(BigInt(overwrite.deny) & ~access),
  });
};

/** For a conversation outside of servers. */
export const setChannelMuted = (channelId: string, muted: boolean) => {
  return request('PATCH', '/users/@me/guilds/@me/settings', {
    body: { channel_overrides: { [channelId]: { muted } } },
  });
};

export const unlinkLobby = (channelId: string) => request('DELETE', `/channels/${channelId}/linked-lobby`);
