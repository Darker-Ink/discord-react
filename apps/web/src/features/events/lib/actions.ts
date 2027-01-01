import { SecondsIn } from '@discord/core';
import { client } from '@/shared/lib/client';

export const EVENT_INVITE_DAYS = 7;

/** For the link that's shown after creating an event. */
export const createEventInvite = (channelId: string) =>
  client.invites.create(channelId, { maxAge: EVENT_INVITE_DAYS * SecondsIn.Day, maxUses: 0 });
