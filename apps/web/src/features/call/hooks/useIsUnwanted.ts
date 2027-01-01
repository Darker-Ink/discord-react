import { isBlocked } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';

/** Whether the user doesn't want to hear from someone. Blocked people aren't ignored too. */
export const useIsUnwanted = (userId: string) => {
  return useClientStore('relationships', (state) => {
    const isBlockedUser = isBlocked(state, userId);

    return {
      isBlocked: isBlockedUser,
      isIgnored: !isBlockedUser && state.relationships[userId]?.user_ignored === true,
    };
  });
};
