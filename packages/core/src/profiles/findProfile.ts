import type { ProfilesState } from '@core/stores';
import type { Profile } from '@core/types';

/**
 * Someone's profile from whichever server it was opened in last. That's enough for what is the same everywhere, like
 * their widgets and their wishlist.
 */
export const findProfile = ({ profiles }: ProfilesState, userId: string): Profile | null => {
  const loaded = Object.values(profiles[userId] ?? {}).filter(({ profile }) => profile);

  return loaded.toSorted((a, b) => b.loadedAt - a.loadedAt)[0]?.profile ?? null;
};
