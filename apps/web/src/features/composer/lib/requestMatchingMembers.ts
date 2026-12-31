import type { Guild } from '@discord-react/core';
import { client } from '@/shared/lib/client';

const DELAY = 200;

/** Server and query pairs that Discord answered or is about to. */
const requested = new Set<string>();

let timer: ReturnType<typeof setTimeout> | undefined;

/** Asks for the members the client doesn't know yet. It waits until the user stops typing. */
export const requestMatchingMembers = ({ id, member_count: total }: Guild, query: string) => {
  const key = `${id}:${query}`;
  const known = Object.keys(client.stores.members.getState().members[id] ?? {}).length;

  clearTimeout(timer);

  if (query === '' || requested.has(key) || known >= total) {
    return;
  }

  timer = setTimeout(() => {
    requested.add(key);
    client.guilds.searchMembers(id, query);
  }, DELAY);
};

// A new session starts without the members that were found.
client.subscribe('READY', () => requested.clear());
