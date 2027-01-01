import type { User } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { isClaimed } from '@/features/settings/pages/account/lib/currentAccount';

/** Something about the user's own account. Without one it's what `null` gives. */
export const useAccount = <Selected>(selector: (user: User | null) => Selected) => {
  return useClientStore('currentUser', ({ user }) => selector(user));
};

export const useIsClaimed = () => useAccount((user) => user !== null && isClaimed(user));

export const useIsUnclaimed = () => useAccount((user) => user !== null && !isClaimed(user));
