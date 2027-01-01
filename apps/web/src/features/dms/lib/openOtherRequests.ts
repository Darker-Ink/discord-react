import { dmModals } from '@/features/dms/modals';
import { client } from '@/shared/lib/client';

/** Friend requests that are probably spam, or from people the user ignores. */
export const openOtherRequests = () => {
  const { spam, ignoredRequests } = client.stores.friends.getState();
  const { users } = client.stores.users.getState();
  const { relationships } = client.stores.relationships.getState();

  const requests = [...new Set([...ignoredRequests, ...spam])].flatMap((id) => {
    const user = users[id];

    return user ? [{ user, isIgnored: relationships[id]?.user_ignored === true }] : [];
  });

  return dmModals.otherRequests.open({ requests });
};
