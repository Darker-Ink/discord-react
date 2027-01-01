import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser } from '@/shared/hooks/useEntities';

/** The apps and games that know who the user is. */
export const useLinkedApplicationIds = () => {
  const userId = useCurrentUser()?.id ?? '';

  return useClientStore('applicationIdentities', ({ identities }) => {
    return identities[userId]?.value?.map(({ application_id: id }) => id) ?? [];
  });
};
