import type { ActionContext } from '@core/actions/context';
import { searchIndexed } from '@core/actions/searchIndexed';
import { MemberSort, Routes } from '@core/constants';
import type { RawMember } from '@core/gateway/normalize';
import type { MemberFilters, MemberOrigin, MemberSearch } from '@core/types';
import { createSearchBody, type MemberCursor } from './createSearchBody';

const DEFAULT_PAGE_SIZE = 12;

/** One request gets enough for a few pages. */
const PAGES_PER_REQUEST = 5;

const MIN_RESULTS = 250;

const NO_FILTERS: MemberFilters = {
  query: '',
  roleIds: [],
  joinedAfter: null,
  joinedBefore: null,
  registeredAfter: null,
  registeredBefore: null,
  joinSource: null,
  inviteCode: null,
  hasUnusualMessages: false,
  isTimedOut: false,
  isSuspectedSpammer: false,
  isQuarantined: false,
};

const NEW_SEARCH: MemberSearch = {
  filters: NO_FILTERS,
  sort: MemberSort.NewestInGuild,
  page: 1,
  pageSize: DEFAULT_PAGE_SIZE,
  status: 'loading',
  userIds: [],
  total: 0,
  newUserIds: [],
};

interface SearchAnswer {
  /** Missing while Discord is still indexing. */
  members?: (Omit<MemberOrigin, 'user_id'> & { member: RawMember })[];

  total_result_count?: number;
}

/** The members page of a server's settings. What it finds is in the `memberSearches` store. */
export const createMemberSearchActions = ({ rest, dispatcher, stores }: ActionContext) => {
  /** The last loaded member of each server's results, and what stops its request. */
  const running = new Map<string, { controller: AbortController; cursor: MemberCursor | null }>();

  const getSearch = (guildId: string) => stores.memberSearches.getState().searches[guildId];

  const update = (guildId: string, changes: Partial<MemberSearch>) => {
    dispatcher.dispatch('MEMBER_SEARCH_UPDATE', { guildId, changes });
  };

  const loadMore = async (guildId: string, search: MemberSearch, cursor: MemberCursor | null, signal: AbortSignal) => {
    const limit = Math.max(search.pageSize * PAGES_PER_REQUEST, MIN_RESULTS);
    const body = createSearchBody(search, limit, cursor);

    const { members = [], total_result_count: total = 0 } = await searchIndexed<SearchAnswer>({
      search: () => rest.post(Routes.members.search(guildId), { body, signal, waitsForRateLimits: true }),
      hasResults: (answer) => answer.members !== undefined,
      onIndexing: () => update(guildId, { status: 'indexing' }),
      signal,
    });

    const origins = members.map(({ member, ...origin }) => ({ ...origin, user_id: member.user?.id ?? '' }));
    const userIds = origins.map(({ user_id: id }) => id);
    const last = members.at(-1)?.member;

    dispatcher.dispatch('MEMBERS_LOADED', { guildId, members: members.map(({ member }) => member) });
    dispatcher.dispatch('MEMBER_ORIGINS_LOADED', { guildId, origins });

    update(
      guildId,
      cursor
        ? { total, userIds: [...new Set([...(getSearch(guildId)?.userIds ?? []), ...userIds])] }
        : { total, userIds, newUserIds: [] },
    );

    return last ? { user_id: userIds.at(-1)!, guild_joined_at: Date.parse(last.joined_at ?? '') } : null;
  };

  /** Loads until there's enough for the page. */
  const load = async (guildId: string, start: MemberCursor | null) => {
    const controller = new AbortController();
    const { signal } = controller;
    let cursor = start;

    running.get(guildId)?.controller.abort();
    running.set(guildId, { controller, cursor });
    update(guildId, { status: 'loading' });

    try {
      for (;;) {
        cursor = await loadMore(guildId, getSearch(guildId)!, cursor, signal);
        signal.throwIfAborted();
        running.set(guildId, { controller, cursor });

        const { userIds, page, pageSize, total } = getSearch(guildId)!;

        if (!cursor || userIds.length >= Math.min(page * pageSize, total)) {
          break;
        }
      }

      update(guildId, { status: 'ready' });
    } catch {
      if (!signal.aborted) {
        update(guildId, { status: 'failed' });
      }
    }
  };

  /** The results from before stay until the new ones are there. */
  const restart = (guildId: string, changes: Partial<MemberSearch> = {}) => {
    update(guildId, { ...changes, page: 1 });

    return load(guildId, null);
  };

  const showPage = async (guildId: string, changes: Partial<MemberSearch>) => {
    const search = getSearch(guildId);

    if (!search) {
      return;
    }

    const { page, pageSize, total, userIds } = { ...search, ...changes };

    update(guildId, changes);

    if (userIds.length < Math.min(page * pageSize, total)) {
      await load(guildId, running.get(guildId)?.cursor ?? null);
    }
  };

  // The members are gone from their store.
  dispatcher.subscribe('READY', () => {
    Object.keys(stores.memberSearches.getState().searches).forEach((guildId) => void restart(guildId));
  });

  const stop = (guildId: string) => {
    running.get(guildId)?.controller.abort();
    running.delete(guildId);
  };

  dispatcher.subscribe('GUILD_DELETE', ({ id }) => stop(id));
  dispatcher.subscribe('LOGOUT', () => [...running.keys()].forEach(stop));

  return {
    /** Call it when the page is opened. Filters from before stay. Needs the permission to manage the server. */
    open: (guildId: string) => {
      if (!getSearch(guildId)) {
        dispatcher.dispatch('MEMBER_SEARCH_START', { guildId, search: NEW_SEARCH });
      }

      return restart(guildId);
    },

    setFilters: (guildId: string, filters: Partial<MemberFilters>) => {
      return restart(guildId, { filters: { ...(getSearch(guildId)?.filters ?? NO_FILTERS), ...filters } });
    },

    clearFilters: (guildId: string) => restart(guildId, { filters: NO_FILTERS }),

    /** `sort` is one of `MemberSort`. */
    setSort: (guildId: string, sort: number) => restart(guildId, { sort }),

    setPage: (guildId: string, page: number) => showPage(guildId, { page }),

    /** Goes to the page with the person who was the first on the old one. */
    setPageSize: (guildId: string, pageSize: number) => {
      const { page = 1, pageSize: previous = pageSize } = getSearch(guildId) ?? {};

      return showPage(guildId, { pageSize, page: Math.floor(((page - 1) * previous) / pageSize) + 1 });
    },

    /** Gets how people came to the server, 200 at most. They arrive in the `memberSearches` store. */
    loadOrigins: async (guildId: string, userIds: string[]) => {
      const known = stores.memberSearches.getState().origins[guildId] ?? {};
      const missing = userIds.filter((id) => !(id in known));

      if (missing.length > 0) {
        const origins = await rest.post<MemberOrigin[]>(Routes.members.supplemental(guildId), {
          body: { user_ids: missing },
          waitsForRateLimits: true,
        });

        dispatcher.dispatch('MEMBER_ORIGINS_LOADED', { guildId, origins });
      }
    },
  };
};
