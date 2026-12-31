import type { ActionContext } from './context';

export const createRelationshipActions = ({ rest }: ActionContext) => ({
  /** Removes a friend, unblocks someone, or turns down a friend request. The gateway updates the store. */
  remove: (userId: string) => rest.delete(`/users/@me/relationships/${userId}`),
});
