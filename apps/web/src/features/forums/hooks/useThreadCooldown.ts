import type { Channel } from '@discord-react/core';
import { useIsSlowModeImmune } from '@/features/composer/hooks/useSlowMode';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useNow } from '@/shared/hooks/useNow';

/** Seconds until the user can make the next post in a forum with slow mode. */
export const useThreadCooldown = ({ id, rate_limit_per_user: seconds = 0 }: Channel) => {
  const end = useClientStore('slowmode', ({ thread }) => thread[id] ?? 0);
  const isImmune = useIsSlowModeImmune(id);
  const now = useNow(end);

  return seconds > 0 && !isImmune ? Math.max(Math.ceil((end - now) / 1000), 0) : 0;
};
