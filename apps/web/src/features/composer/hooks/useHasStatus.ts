import type { Channel } from '@discord-react/core';
import { useTypingNames } from '@/features/composer/hooks/useTypingNames';

/** Whether there's something above the input: who's typing, or the slow mode. */
export const useHasStatus = (channel: Channel) => {
  const names = useTypingNames(channel);

  return names.length > 0 || Boolean(channel.rate_limit_per_user);
};
