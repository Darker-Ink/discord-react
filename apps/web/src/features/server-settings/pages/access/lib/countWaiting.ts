import type { Guild } from '@discord/core';
import { client } from '@/shared/lib/client';
import { isReviewed } from './accessValues';

/** How many people applied and wait for an answer. */
export const countWaiting = async (guild: Guild) => {
  if (!isReviewed(guild)) {
    return 0;
  }

  try {
    await client.applicants.load(guild.id, 'SUBMITTED');

    return client.stores.applicants.getState().pendingCounts[guild.id] ?? 0;
  } catch {
    return 0;
  }
};
