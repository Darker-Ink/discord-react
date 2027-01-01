import { followStore, type Channel, type Member, type User } from '@discord/core';
import { createStore } from 'zustand/vanilla';
import { client } from './client';

interface Named {
  users: User;
  members: Member;
  channels: Channel;
}

type Kind = keyof Named;

const { channels, members, users } = client.stores;

const readers: { [Name in Kind]: (id: string, guildId: string) => Named[Name] | undefined } = {
  users: (id) => users.getState().users[id],
  members: (id, guildId) => members.getState().members[guildId]?.[id],
  channels: (id) => channels.getState().channels[id],
};

/** What was shown without a name, because the client didn't know it yet. */
const missing = {
  users: new Map<string, [id: string, guildId: string]>(),
  members: new Map<string, [id: string, guildId: string]>(),
  channels: new Map<string, [id: string, guildId: string]>(),
};

/** Counts how often some of the missing names arrived. What shows names looks them up again then. */
export const missingNames = createStore<number>(() => 0);

/** Finds what a mention is for, and remembers when there's nothing yet. */
export const lookUp = <Name extends Kind>(kind: Name, id: string, guildId: string | null = null) => {
  const found = readers[kind](id, guildId ?? '');

  if (!found) {
    missing[kind].set(`${guildId}:${id}`, [id, guildId ?? '']);
  }

  return found;
};

const check = (kind: Kind) => {
  const arrived = [...missing[kind]].filter(([, [id, guildId]]) => readers[kind](id, guildId));

  arrived.forEach(([key]) => missing[kind].delete(key));

  if (arrived.length > 0) {
    missingNames.setState((count) => count + 1, true);
  }
};

followStore(users, () => check('users'));
followStore(members, () => check('members'));
followStore(channels, () => check('channels'));
