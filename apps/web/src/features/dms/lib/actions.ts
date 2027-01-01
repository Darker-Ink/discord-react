import { SecondsIn } from '@discord/core';
import { client } from '@/shared/lib/client';

/** How long an invite to a group works. */
export const INVITE_HOURS = 24;

export const createGroupInvite = (channelId: string) => {
  return client.invites.create(channelId, { maxAge: INVITE_HOURS * SecondsIn.Hour });
};
