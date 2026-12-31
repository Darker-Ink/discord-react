import { MINUTE } from '@core/constants';

/** What stops being shown is often shown again soon, like when the user goes back. */
const RELEASE_DELAY = MINUTE;

type Counts = Map<string, number>;

/** Several places can watch the same thing of a server. It ends a while after the last one stopped. */
export const createWatchers = (onChange: (guildId: string, keys: string[]) => void) => {
  const guilds = new Map<string, Counts>();
  let released: { guildId: string; counts: Counts; keys: string[] }[] = [];
  let timer: ReturnType<typeof setTimeout> | undefined;

  const get = (guildId: string) => [...(guilds.get(guildId)?.keys() ?? [])];

  const decrement = (counts: Counts, key: string) => {
    const count = (counts.get(key) ?? 0) - 1;

    if (count > 0) {
      counts.set(key, count);
    } else {
      counts.delete(key);
    }
  };

  const applyReleases = () => {
    const before = new Map(released.map(({ guildId }) => [guildId, get(guildId).length]));

    timer = undefined;

    for (const { counts, keys } of released) {
      keys.forEach((key) => decrement(counts, key));
    }

    released = [];

    for (const [guildId, length] of before) {
      const keys = get(guildId);

      if (keys.length < length) {
        onChange(guildId, keys);
      }

      if (keys.length === 0) {
        guilds.delete(guildId);
      }
    }
  };

  return {
    get,
    guildIds: () => [...guilds.keys()],

    /** Returns the function that stops it. */
    watch: (guildId: string, keys: string[]) => {
      const counts: Counts = guilds.get(guildId) ?? new Map();
      const hasNew = keys.some((key) => !counts.has(key));
      let isReleased = false;

      guilds.set(guildId, counts);
      keys.forEach((key) => counts.set(key, (counts.get(key) ?? 0) + 1));

      if (hasNew) {
        onChange(guildId, get(guildId));
      }

      return () => {
        if (!isReleased) {
          isReleased = true;
          released.push({ guildId, counts, keys });
          timer ??= setTimeout(applyReleases, RELEASE_DELAY);
        }
      };
    },

    reset: () => {
      clearTimeout(timer);
      timer = undefined;
      released = [];
      guilds.clear();
    },
  };
};
