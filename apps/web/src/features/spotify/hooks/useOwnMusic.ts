import { ActivityFlags, findSpotifyActivity, hasFlag } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';

/** What the user listens to, when others can listen along. */
export const useOwnMusic = () => {
  return useClientStore('ownPresence', ({ activities }) => {
    const activity = findSpotifyActivity(activities);

    return activity && hasFlag(activity.flags, ActivityFlags.Sync) ? activity : undefined;
  });
};
