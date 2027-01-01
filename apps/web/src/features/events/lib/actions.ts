import { client } from '@/shared/lib/client';

const SEVEN_DAYS = 7 * 24 * 60 * 60;

/** For the link that's shown after creating an event. */
export const createEventInvite = (channelId: string) => client.invites.create(channelId, { maxAge: SEVEN_DAYS });
