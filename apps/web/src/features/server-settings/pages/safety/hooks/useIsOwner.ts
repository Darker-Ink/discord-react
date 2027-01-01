import type { Guild } from '@discord/core';
import { useCurrentUser } from '@/shared/hooks/useEntities';

/** Some things can only be changed by the owner, and only with two-factor authentication. */
export const useIsOwner = ({ owner_id: ownerId }: Guild) => {
  const user = useCurrentUser();

  return { isOwner: user?.id === ownerId, hasMfa: user?.mfa_enabled ?? false };
};
