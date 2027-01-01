import type { APIBan } from 'discord-api-types/v10';
import type { ActionContext } from '@core/actions/context';
import { Routes } from '@core/constants';

interface BanOptions {
  /** Messages from this long ago are deleted too. 7 days at most. */
  deleteMessageSeconds?: number;

  reason?: string;
}

const PAGE_SIZE = 1000;
const SEARCH_RESULTS = 10;

export const createBanActions = ({ rest }: ActionContext) => ({
  /** Sorted by user id. `after` is the last id of the page before. */
  getBans: (guildId: string, { after, limit = PAGE_SIZE }: { after?: string; limit?: number } = {}) => {
    return rest.get<APIBan[]>(Routes.bans.all(guildId), { query: { limit, after } });
  },

  /** By name, and by id for ids in `userIds`. */
  searchBans: (guildId: string, query: string, { userIds, limit = SEARCH_RESULTS }: BanSearch = {}) => {
    return rest.get<APIBan[]>(Routes.bans.search(guildId), {
      query: { limit, query: query.trim() || undefined, user_ids: userIds },
    });
  },

  ban: (guildId: string, userId: string, { deleteMessageSeconds = 0, reason }: BanOptions = {}) => {
    return rest.put(Routes.bans.root(guildId, userId), {
      body: { delete_message_seconds: deleteMessageSeconds },
      reason,
    });
  },

  /** Runs in the background. The gateway tells when it's done. */
  banMany: (guildId: string, userIds: string[], { deleteMessageSeconds = 0, reason }: BanOptions = {}) => {
    return rest.post(Routes.bans.bulk(guildId), {
      body: { user_ids: userIds, delete_message_seconds: deleteMessageSeconds },
      reason,
    });
  },

  unban: (guildId: string, userId: string) => rest.delete(Routes.bans.root(guildId, userId)),
});

interface BanSearch {
  userIds?: string[];
  limit?: number;
}
