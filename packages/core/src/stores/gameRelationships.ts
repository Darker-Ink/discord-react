import { RelationshipType } from '@core/constants';
import { isEqual, keyBy, omit } from '@core/lib';
import type { GameRelationship } from '@core/types';
import { createEventStore } from './createEventStore';

export interface GameRelationshipsState {
  /** By `getGameRelationshipKey`. Two people can be friends in several games. */
  relationships: Record<string, GameRelationship>;
}

type Ids = Pick<GameRelationship, 'id' | 'application_id'>;

export const getGameRelationshipKey = ({ id, application_id: applicationId }: Ids) => `${id}-${applicationId}`;

/** In which games the user is friends with someone. */
export const getSharedGames = ({ relationships }: GameRelationshipsState, userId: string) => {
  return Object.values(relationships)
    .filter(({ id, type }) => id === userId && type === RelationshipType.Friend)
    .map(({ application_id: applicationId }) => applicationId);
};

export const createGameRelationshipsStore = createEventStore<GameRelationshipsState>({
  initialState: { relationships: {} },
  handlers: {
    READY: (_state, { gameRelationships }) => ({ relationships: keyBy(gameRelationships, getGameRelationshipKey) }),

    GAME_RELATIONSHIP_ADD: (state, { user: _user, ...relationship }) => {
      const key = getGameRelationshipKey(relationship);

      return isEqual(state.relationships[key], relationship)
        ? state
        : { relationships: { ...state.relationships, [key]: relationship } };
    },

    GAME_RELATIONSHIP_REMOVE: ({ relationships }, ids) => ({
      relationships: omit(relationships, getGameRelationshipKey(ids)),
    }),

    /** Nobody can answer a request from a game that's gone. */
    APPLICATIONS_NOT_FOUND: (state, { applicationIds }) => {
      const dead = Object.entries(state.relationships).filter(([, { application_id: applicationId, type }]) => {
        return type !== RelationshipType.Friend && applicationIds.includes(applicationId);
      });

      return dead.length > 0 ? { relationships: omit(state.relationships, ...dead.map(([key]) => key)) } : state;
    },

    LOGOUT: () => ({ relationships: {} }),
  },
});
