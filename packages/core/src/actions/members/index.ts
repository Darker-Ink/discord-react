import type { ActionContext } from '@core/actions/context';
import { MINUTE, Opcode, Routes } from '@core/constants';
import { createMemberFinder } from './createMemberFinder';
import { createMemberLoader } from './createMemberLoader';
import { watchTimeouts } from './watchTimeouts';

const ROLE_COUNTS_AGE = 2 * MINUTE;

/** Gets members and how many there are. They arrive in the stores. */
export const createMemberActions = (context: ActionContext) => {
  const { rest, gateway, dispatcher } = context;
  const loader = createMemberLoader(context);

  /** When the counts of a server's roles were loaded. */
  const roleCountsLoadedAt = new Map<string, number>();

  /** The channel whose count was asked for last. */
  let countedChannel: { guild_id: string; channel_id: string } | null = null;

  watchTimeouts(context);

  // The answer may not have come before the connection was lost.
  dispatcher.subscribe('READY', () => {
    if (countedChannel) {
      gateway.send(Opcode.RequestChannelMemberCount, countedChannel);
    }
  });

  dispatcher.subscribe('LOGOUT', () => {
    countedChannel = null;
    roleCountsLoadedAt.clear();
  });

  return {
    ...loader,
    ...createMemberFinder(context),

    /**
     * Gets up to 1000 of the newest members, or one whose name starts with `query`. `after` is the member of the last
     * page who joined first. It goes back 10,000 members.
     */
    findRecent: (guildId: string, { query = '', after = null }: { query?: string; after?: string | null } = {}) => {
      gateway.send(Opcode.SearchRecentMembers, { guild_id: guildId, query, continuation_token: after });
    },

    /** Gets how many people can see a channel. */
    countChannel: (guildId: string, channelId: string) => {
      countedChannel = { guild_id: guildId, channel_id: channelId };
      gateway.send(Opcode.RequestChannelMemberCount, countedChannel);
    },

    /** Gets how many people have each role. Counts from a moment ago are kept, unless they're known to be wrong. */
    countRoles: async (guildId: string, { isOutdated = false } = {}) => {
      if (!isOutdated && Date.now() - (roleCountsLoadedAt.get(guildId) ?? 0) < ROLE_COUNTS_AGE) {
        return;
      }

      const counts = await rest.get<Record<string, number>>(Routes.roles.memberCounts(guildId));

      roleCountsLoadedAt.set(guildId, Date.now());
      dispatcher.dispatch('ROLE_MEMBER_COUNTS_LOADED', { guildId, counts });
    },

    /** Gets the people with a role, 100 at most. Returns their ids. */
    loadRole: async (guildId: string, roleId: string) => {
      const userIds = await rest.get<string[]>(Routes.roles.memberIds(guildId, roleId));

      loader.request(guildId, userIds);

      return userIds;
    },
  };
};
