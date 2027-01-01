import type { APIInvite } from 'discord-api-types/v10';
import { request } from '@/shared/lib/request';

/** In seconds. */
const INVITE_LIFETIME = 24 * 60 * 60;

export const createGroupInvite = (channelId: string) => {
  return request<APIInvite>('POST', `/channels/${channelId}/invites`, { body: { max_age: INVITE_LIFETIME } });
};
