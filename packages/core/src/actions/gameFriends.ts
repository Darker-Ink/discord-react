import { RelationshipType, Routes } from '@core/constants';
import type { ActionContext } from './context';

/** Friends from games. Only games can send these requests. The gateway updates the store after each of these. */
export const createGameFriendActions = ({ rest }: ActionContext) => ({
  /** Accepts a request. */
  accept: (userId: string, applicationId: string) => {
    return rest.put(Routes.relationships.inGame(userId, applicationId), { body: { type: RelationshipType.Friend } });
  },

  /** Removes a friend, or takes back or turns down a request. */
  remove: (userId: string, applicationId: string) => {
    return rest.delete(Routes.relationships.inGame(userId, applicationId));
  },
});
