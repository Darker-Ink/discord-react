import { client } from '@/shared/lib/client';

/** In seconds. */
const INVITE_LIFETIME = 24 * 60 * 60;

export const createGroupInvite = (channelId: string) => client.invites.create(channelId, { maxAge: INVITE_LIFETIME });
