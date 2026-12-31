import { Permissions, type Channel } from '@discord-react/core';
import { useStore } from 'zustand';
import { getCooldownEnd, lastSentStore } from '@/features/composer/lib/lastSent';
import { useNow } from '@/shared/hooks/useNow';
import { usePermissions } from '@/shared/hooks/usePermissions';

export const useIsSlowModeImmune = (channelId: string) => {
  return usePermissions(channelId).can(Permissions.BypassSlowmode);
};

/** Seconds until the user can send the next message in a channel with slow mode. */
export const useCooldown = (channel: Channel) => {
  useStore(lastSentStore, (times) => times[channel.id]);

  const end = getCooldownEnd(channel);
  const now = useNow(end);
  const seconds = Math.ceil((end - now) / 1000);

  return Math.min(Math.max(seconds, 0), channel.rate_limit_per_user ?? 0);
};
