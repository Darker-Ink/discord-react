import type { APIChannel } from 'discord-api-types/v10';
import { client } from '@/shared/lib/client';
import { request } from '@/shared/lib/request';

/** A group with one other person in it. */
export const createGroupWith = (userId: string) => {
  return request<APIChannel>('POST', '/users/@me/channels/group-dm-shell', { body: { recipient_id: userId } });
};

/** In seconds. */
const INVITE_LIFETIME = 24 * 60 * 60;

export const createGroupInvite = (channelId: string) => client.invites.create(channelId, { maxAge: INVITE_LIFETIME });
