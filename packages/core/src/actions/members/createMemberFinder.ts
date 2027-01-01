import type { ActionContext } from '@core/actions/context';
import { MINUTE, Opcode } from '@core/constants';

/** Waits until the user stops typing. */
const DELAY = 200;

/** The same search isn't made again for this long. */
const MAX_AGE = MINUTE;

interface FindOptions {
  /** Up to 100. */
  limit?: number;

  presences?: boolean;
}

/** Finds members by name, for autocompletes. */
export const createMemberFinder = ({ gateway, dispatcher, stores }: ActionContext) => {
  /** Server and query to when that was sent. */
  const sent = new Map<string, number>();

  let timer: ReturnType<typeof setTimeout> | undefined;

  const needsSearch = (guildId: string, query: string) => {
    const known = Object.keys(stores.members.getState().members[guildId] ?? {}).length;
    const total = stores.guilds.getState().guilds[guildId]?.member_count ?? 0;

    return known < total && Date.now() - (sent.get(`${guildId}:${query}`) ?? 0) > MAX_AGE;
  };

  // The members that were found are gone.
  dispatcher.subscribe('READY', () => sent.clear());

  return {
    /**
     * Gets members of these servers whose name starts with `query`. They arrive in the members store. Says whether
     * Discord is asked, because what's known can be enough.
     */
    find: (guildIds: string[], text: string, { limit = 10, presences = true }: FindOptions = {}) => {
      const query = text.trim().toLowerCase();
      const wanted = guildIds.filter((id) => needsSearch(id, query));

      clearTimeout(timer);

      if (wanted.length === 0) {
        return false;
      }

      timer = setTimeout(() => {
        wanted.forEach((id) => sent.set(`${id}:${query}`, Date.now()));
        gateway.send(Opcode.RequestGuildMembers, { guild_id: wanted, query, limit, presences });
      }, DELAY);

      return true;
    },
  };
};
