import { RelationshipType, Routes } from '@core/constants';
import type { ActionContext } from './context';

export const createRelationshipActions = ({ rest }: ActionContext) => {
  // The gateway updates the store after each of these.
  const getPath = (userId: string) => Routes.relationships.root(userId);

  return {
    /** Sends a friend request, or accepts theirs. */
    add: (userId: string) => rest.put(getPath(userId), { body: {} }),

    block: (userId: string) => rest.put(getPath(userId), { body: { type: RelationshipType.Blocked } }),

    /** Removes a friend, unblocks someone, or turns down a friend request. */
    remove: (userId: string) => rest.delete(getPath(userId)),
  };
};
