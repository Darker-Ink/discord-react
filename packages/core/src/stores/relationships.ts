import { RelationshipType } from '@core/constants';
import { isEqual, keyById, omit } from '@core/lib';
import type { AppEvents } from '@core/events';
import type { Relationship } from '@core/types';
import { createEventStore } from './createEventStore';

export interface RelationshipsState {
  /** By user id. People the user only ignores are in here too, with the type `None`. */
  relationships: Record<string, Relationship>;
}

export const isFriend = ({ relationships }: RelationshipsState, userId: string) => {
  return relationships[userId]?.type === RelationshipType.Friend;
};

export const isBlocked = ({ relationships }: RelationshipsState, userId: string) => {
  return relationships[userId]?.type === RelationshipType.Blocked;
};

export const isBlockedOrIgnored = (state: RelationshipsState, userId: string) => {
  return isBlocked(state, userId) || state.relationships[userId]?.user_ignored === true;
};

const set = (
  { relationships }: RelationshipsState,
  { user: _user, should_notify: _notify, ...relationship }: AppEvents['RELATIONSHIP_ADD'],
) =>
  isEqual(relationships[relationship.id], relationship)
    ? { relationships }
    : { relationships: { ...relationships, [relationship.id]: relationship } };

export const createRelationshipsStore = createEventStore<RelationshipsState>({
  initialState: { relationships: {} },
  handlers: {
    READY: (_state, { relationships }) => ({ relationships: keyById(relationships) }),
    RELATIONSHIP_ADD: set,

    /** What's missing was removed, like a nickname. */
    RELATIONSHIP_UPDATE: (state, update) => {
      return set(state, { type: state.relationships[update.id]?.type ?? RelationshipType.None, ...update });
    },

    /** Someone who was ignored stays ignored when they aren't a friend anymore. */
    RELATIONSHIP_REMOVE: (state, { id, user_ignored: isIgnored }) => {
      return isIgnored
        ? set(state, { id, type: RelationshipType.None, user_ignored: true })
        : { relationships: omit(state.relationships, id) };
    },

    RELATIONSHIP_REQUESTS_CLEARED: ({ relationships }, { onlyHidden }) => {
      const cleared = Object.values(relationships).filter(
        ({ type, is_spam_request: isSpam, user_ignored: isIgnored }) => {
          return type === RelationshipType.IncomingRequest && (!onlyHidden || isSpam || isIgnored);
        },
      );

      return { relationships: omit(relationships, ...cleared.map(({ id }) => id)) };
    },

    LOGOUT: () => ({ relationships: {} }),
  },
});
