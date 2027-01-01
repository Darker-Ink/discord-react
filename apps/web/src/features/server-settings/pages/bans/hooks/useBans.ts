import { useCallback, useEffect, useState } from 'react';
import { parseBanSearch, type Ban } from '@/features/server-settings/pages/bans/lib/banSearch';
import { client } from '@/shared/lib/client';

/** How many there are in a batch. */
export const BATCH_SIZE = 1000;

/** The bans of a server that are loaded so far. The first batch loads by itself. */
export const useBans = (guildId: string) => {
  const [bans, setBans] = useState<ReadonlyMap<string, Ban>>(new Map());

  const add = useCallback((loaded: Ban[]) => {
    setBans((current) => new Map([...current, ...loaded.map((ban): [string, Ban] => [ban.user.id, ban])]));
  }, []);

  const loadMore = useCallback(
    (after?: string) => {
      client.moderation.getBans(guildId, { after, limit: BATCH_SIZE }).then(add, () => {});
    },
    [add, guildId],
  );

  /** For bans that aren't loaded yet. */
  const search = useCallback(
    async (query: string) => {
      const { name, userIds } = parseBanSearch(query);

      try {
        add(await client.moderation.searchBans(guildId, name, { userIds: userIds.length > 0 ? userIds : undefined }));
      } catch {
        // Then it only finds the ones that are loaded.
      }
    },
    [add, guildId],
  );

  useEffect(() => loadMore(), [loadMore]);

  useEffect(() => {
    const subscriptions = [
      client.subscribe('GUILD_BAN_ADD', ({ guild_id: id, user }) => {
        if (id === guildId) {
          add([{ user, reason: null }]);
        }
      }),

      client.subscribe('GUILD_BAN_REMOVE', ({ guild_id: id, user }) => {
        if (id === guildId) {
          setBans((current) => new Map([...current].filter(([userId]) => userId !== user.id)));
        }
      }),
    ];

    return () => subscriptions.forEach((unsubscribe) => unsubscribe());
  }, [add, guildId]);

  return { bans, loadMore, search };
};
