import type { APIChannel, APIInvite } from 'discord-api-types/v10';
import { request } from '@/shared/lib/request';

interface GroupChanges {
  name?: string;

  /** A data URI. Null removes it. */
  icon?: string | null;
}

export const updateGroup = (channelId: string, changes: GroupChanges) => {
  return request('PATCH', `/channels/${channelId}`, { body: changes });
};

export const leaveGroup = (channelId: string, silent: boolean) => {
  return request('DELETE', `/channels/${channelId}`, { query: { silent } });
};

/** Nobody is told about it. */
export const leaveGroups = (channelIds: string[]) => {
  return request('POST', '/users/@me/channels/bulk-leave', { body: { channel_ids: channelIds } });
};

/** With more than one person it's a group. */
export const createConversation = async (userIds: string[], { name, icon }: GroupChanges = {}) => {
  const channel = await request<APIChannel>('POST', '/users/@me/channels', { body: { recipients: userIds } });

  if (name || icon) {
    await updateGroup(channel.id, { ...(name && { name }), ...(icon && { icon }) });
  }

  return channel;
};

/** Adding someone to a conversation with one person makes a new group, so this gives back the channel's id. */
export const addToConversation = async (channelId: string, userIds: string[]) => {
  let currentId = channelId;

  for (const userId of userIds) {
    const group = await request<APIChannel | undefined>('PUT', `/channels/${currentId}/recipients/${userId}`);

    currentId = group?.id ?? currentId;
  }

  return currentId;
};

/** In seconds. */
const INVITE_LIFETIME = 24 * 60 * 60;

export const createGroupInvite = (channelId: string) => {
  return request<APIInvite>('POST', `/channels/${channelId}/invites`, { body: { max_age: INVITE_LIFETIME } });
};

export const acceptFriendRequest = (userId: string) => {
  return request('PUT', `/users/@me/relationships/${userId}`, { body: {} });
};

export const ignoreFriendRequest = (userId: string) => request('DELETE', `/users/@me/relationships/${userId}`);

const PENDING_INCOMING = 3;
const SPAM_AND_IGNORED = [1, 2];

export const clearOtherRequests = () => {
  return request('DELETE', '/users/@me/relationships', {
    query: { relationship_type: PENDING_INCOMING },
    body: { filters: SPAM_AND_IGNORED },
  });
};
