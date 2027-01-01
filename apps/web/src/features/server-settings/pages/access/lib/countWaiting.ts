import type { Guild } from '@discord/core';
import { client } from '@/shared/lib/client';
import { isReviewed } from './accessValues';

/** How many people applied and wait for an answer. */
export const countWaiting = async (guild: Guild) => {
  if (!isReviewed(guild)) {
    return 0;
  }

  try {
    const { total } = await client.community.getJoinRequests(guild.id, { status: 'SUBMITTED' });

    return total;
  } catch {
    return 0;
  }
};
