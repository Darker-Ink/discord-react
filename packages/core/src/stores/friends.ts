import type { StoreApi } from 'zustand/vanilla';
import { RelationshipType } from '@core/constants';
import { isEqual } from '@core/lib';
import type { Relationship, User } from '@core/types';
import { createDerivedStore } from './createDerivedStore';
import type { PresencesState } from './presences';
import type { RelationshipsState } from './relationships';
import type { UsersState } from './users';

/** User ids for the lists of the friends page. People are sorted by name, requests by time with the newest first. */
export interface FriendsState {
  friends: string[];

  /** The friends who aren't offline. */
  online: string[];

  incoming: string[];
  outgoing: string[];

  /** Requests that Discord thinks are spam. */
  spam: string[];

  /** Requests from people the user ignores. */
  ignoredRequests: string[];

  blocked: string[];
  ignored: string[];
}

interface UsedStores {
  relationships: StoreApi<RelationshipsState>;
  users: StoreApi<UsersState>;
  presences: StoreApi<PresencesState>;
}

const EMPTY: FriendsState = {
  friends: [],
  online: [],
  incoming: [],
  outgoing: [],
  spam: [],
  ignoredRequests: [],
  blocked: [],
  ignored: [],
};

/** Ignoring someone who's blocked changes nothing, so they're only in one list. */
const getLists = ({ type, is_spam_request: isSpam, user_ignored: isIgnored }: Relationship): (keyof FriendsState)[] => {
  const ignored: (keyof FriendsState)[] = isIgnored ? ['ignored'] : [];

  switch (type) {
    case RelationshipType.Friend:
      return ['friends', ...ignored];

    case RelationshipType.Blocked:
      return ['blocked'];

    case RelationshipType.OutgoingRequest:
      return ['outgoing', ...ignored];

    case RelationshipType.IncomingRequest:
      if (isSpam) {
        return ['spam', ...ignored];
      }

      return isIgnored ? ['ignoredRequests', 'ignored'] : ['incoming'];

    default:
      return ignored;
  }
};

const getSortName = ({ nickname }: Relationship, user: User) => {
  return (nickname ?? user.global_name ?? user.username).toLowerCase();
};

const compare = (a: string, b: string) => Number(a > b) - Number(a < b);

const calculate = ({ relationships, users, presences }: UsedStores, previous: FriendsState): FriendsState => {
  const known = users.getState().users;
  const shown = presences.getState().presences;

  const people = Object.values(relationships.getState().relationships).flatMap((relationship) => {
    const user = known[relationship.id];

    return user ? [{ relationship, name: getSortName(relationship, user) }] : [];
  });

  const lists = Map.groupBy(
    people
      .sort((a, b) => compare(a.name, b.name))
      .flatMap((person) => getLists(person.relationship).map((list) => ({ list, person }))),
    ({ list }) => list,
  );

  const getIds = (list: keyof FriendsState) => (lists.get(list) ?? []).map(({ person }) => person.relationship.id);

  const getRequests = (list: keyof FriendsState) => {
    return (lists.get(list) ?? [])
      .map(({ person }) => person.relationship)
      .sort((a, b) => compare(b.since ?? '', a.since ?? ''))
      .map(({ id }) => id);
  };

  const friends = getIds('friends');

  const next: FriendsState = {
    friends,
    online: friends.filter((id) => (shown[id]?.status ?? 'offline') !== 'offline'),
    incoming: getRequests('incoming'),
    outgoing: getRequests('outgoing'),
    spam: getRequests('spam'),
    ignoredRequests: getRequests('ignoredRequests'),
    blocked: getIds('blocked'),
    ignored: getIds('ignored'),
  };

  const names = Object.keys(next) as (keyof FriendsState)[];

  return Object.fromEntries(
    names.map((name) => [name, isEqual(previous[name], next[name]) ? previous[name] : next[name]]),
  ) as unknown as FriendsState;
};

export const createFriendsStore = (stores: UsedStores): StoreApi<FriendsState> => {
  return createDerivedStore([stores.relationships, stores.users, stores.presences], EMPTY, (previous) => {
    return calculate(stores, previous);
  });
};
