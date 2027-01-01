import {
  PROVISIONAL_ACCOUNT_FLAG,
  RelationshipType,
  type GameRelationship,
  type Relationship,
  type User,
} from '@discord/core';
import { getDisplayName } from '@/shared/lib/names';

/** Someone in the lists of the friends page. */
export interface Person {
  /** The user's id, or a longer one for someone from a game: they can send a request from each game. */
  id: string;

  user: User;

  /** Missing for suggestions. */
  relationship?: Relationship;

  /** When they're a friend from a game, or want to be one. */
  game?: GameRelationship;
}

/** What people are found by: their names and the nickname that the user gave them. */
export const matchesSearch = ({ user, relationship }: Person, search: string) => {
  const names = [user.username, relationship?.nickname, user.global_name];

  return names.some((name) => name?.toLowerCase().includes(search.toLowerCase()));
};

export const isIncoming = ({ relationship, game }: Person) => {
  return (game ?? relationship)?.type === RelationshipType.IncomingRequest;
};

const getSortName = ({ user, relationship }: Person) => {
  return (relationship?.nickname ?? getDisplayName(user)).toLowerCase();
};

const getSince = ({ relationship, game }: Person) => (game ?? relationship)?.since ?? '';

const compareText = (a: string, b: string) => Number(a > b) - Number(a < b);

/** By name, but the requests from others by time with the newest first. */
export const comparePeople = (a: Person, b: Person) => {
  return isIncoming(a) && isIncoming(b)
    ? compareText(getSince(b), getSince(a))
    : Number(isIncoming(b)) - Number(isIncoming(a)) || compareText(getSortName(a), getSortName(b));
};

/** The game they're from, or the one their friend request was sent from. */
export const getApplicationId = ({ relationship, game }: Person) => {
  return game?.application_id ?? relationship?.origin_application_id ?? null;
};

/** They only have an account for a game, without a username or calls. */
export const isProvisional = ({ flags = 0, public_flags: publicFlags = 0 }: User) => {
  return ((flags | publicFlags) & PROVISIONAL_ACCOUNT_FLAG) !== 0;
};
