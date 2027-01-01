import { RelationshipType, type Relationship, type User } from '@discord-react/core';

/** Someone in the lists of the friends page. */
export interface Person {
  user: User;

  /** Missing for suggestions. */
  relationship?: Relationship;
}

/** What people are found by: their names and the nickname that the user gave them. */
export const matchesSearch = ({ user, relationship }: Person, search: string) => {
  const names = [user.username, relationship?.nickname, user.global_name];

  return names.some((name) => name?.toLowerCase().includes(search.toLowerCase()));
};

export const isIncoming = ({ relationship }: Person) => relationship?.type === RelationshipType.IncomingRequest;
