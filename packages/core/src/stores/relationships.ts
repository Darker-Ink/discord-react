import { RelationshipType } from '@core/constants';
import { keyById, omit, updateKey } from '@core/lib';
import type { Relationship } from '@core/types';
import { createEventStore } from './createEventStore';

export interface RelationshipsState {
  relationships: Record<string, Relationship>;
}

export const isBlocked = ({ relationships }: RelationshipsState, userId: string) => {
  return relationships[userId]?.type === RelationshipType.Blocked;
};

export const isBlockedOrIgnored = (state: RelationshipsState, userId: string) => {
  return isBlocked(state, userId) || state.relationships[userId]?.user_ignored === true;
};

export const createRelationshipsStore = createEventStore<RelationshipsState>({
  initialState: { relationships: {} },
  handlers: {
    READY: (_state, { relationships }) => ({ relationships: keyById(relationships) }),

    RELATIONSHIP_ADD: ({ relationships }, { user: _user, ...relationship }) => ({
      relationships: { ...relationships, [relationship.id]: relationship },
    }),

    RELATIONSHIP_UPDATE: ({ relationships }, update) => ({
      relationships: updateKey(relationships, update.id, (relationship) => ({ ...relationship, ...update })),
    }),

    RELATIONSHIP_REMOVE: ({ relationships }, { id }) => ({ relationships: omit(relationships, id) }),

    LOGOUT: () => ({ relationships: {} }),
  },
});
