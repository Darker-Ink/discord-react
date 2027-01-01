import type { StoreApi } from 'zustand/vanilla';
import { RelationshipType } from '@core/constants';
import { keepEqual } from '@core/lib';
import type { GameRelationship, Relationship } from '@core/types';
import { createDerivedStore } from './createDerivedStore';
import { compareRequests, compareText, getFriendLists, getSortName } from './friends';
import type { GameRelationshipsState } from './gameRelationships';
import type { PresencesState } from './presences';
import type { RelationshipsState } from './relationships';
import type { UsersState } from './users';

/**
 * Who the user only knows from games, for the same lists as in `friends`. They aren't in those: someone can send a
 * request from each game, and each has its own answer.
 */
export interface GameFriendsState {
  /** Everyone once, without the friends on Discord. */
  friends: GameRelationship[];

  /** The friends who aren't offline. */
  online: GameRelationship[];

  incoming: GameRelationship[];
  outgoing: GameRelationship[];

  /** Requests from people whose friend request is spam. */
  spam: GameRelationship[];

  /** Requests from people the user ignores. */
  ignoredRequests: GameRelationship[];
}

interface UsedStores {
  gameRelationships: StoreApi<GameRelationshipsState>;
  relationships: StoreApi<RelationshipsState>;
  users: StoreApi<UsersState>;
  presences: StoreApi<PresencesState>;
}

const EMPTY: GameFriendsState = {
  friends: [],
  online: [],
  incoming: [],
  outgoing: [],
  spam: [],
  ignoredRequests: [],
};

/** Spam and ignored are about the person, not the request. */
const getLists = ({ id, type }: GameRelationship, person: Relationship | undefined) => {
  return getFriendLists({ ...person, id, type });
};

const calculate = (stores: UsedStores, previous: GameFriendsState): GameFriendsState => {
  const { users } = stores.users.getState();
  const { relationships } = stores.relationships.getState();
  const { presences } = stores.presences.getState();

  const people = Object.values(stores.gameRelationships.getState().relationships)
    .flatMap((game) => {
      const user = users[game.id];
      const person = relationships[game.id];

      return user ? [{ game, name: getSortName(person ?? {}, user), lists: getLists(game, person) }] : [];
    })
    .sort((a, b) => compareText(a.name, b.name));

  const getList = (list: keyof GameFriendsState) => {
    return people.filter(({ lists }) => (lists as string[]).includes(list)).map(({ game }) => game);
  };

  const friends = getList('friends').filter(({ id }, index, all) => {
    return relationships[id]?.type !== RelationshipType.Friend && all.findIndex((other) => other.id === id) === index;
  });

  return keepEqual(previous, {
    friends,
    online: friends.filter(({ id }) => (presences[id]?.status ?? 'offline') !== 'offline'),
    incoming: getList('incoming').sort(compareRequests),
    outgoing: getList('outgoing').sort(compareRequests),
    spam: getList('spam').sort(compareRequests),
    ignoredRequests: getList('ignoredRequests').sort(compareRequests),
  });
};

export const createGameFriendsStore = (stores: UsedStores): StoreApi<GameFriendsState> => {
  const sources = [stores.gameRelationships, stores.relationships, stores.users, stores.presences];

  return createDerivedStore(sources, EMPTY, (previous) => calculate(stores, previous));
};
