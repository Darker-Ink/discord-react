import type { Channel } from '@discord/core';
import { useTypists } from '@/features/composer/hooks/useTypists';

/** Whether there's something above the input: who's typing, or the slow mode. */
export const useHasStatus = (channel: Channel) => {
  const typists = useTypists(channel);

  return typists.length > 0 || Boolean(channel.rate_limit_per_user);
};
