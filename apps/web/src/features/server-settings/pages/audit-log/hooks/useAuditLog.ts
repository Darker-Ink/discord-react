import type { APIAuditLog, APIUser } from 'discord-api-types/v10';
import type { Guild } from '@discord/core';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { findDeletedNames, type AuditData } from '@/features/server-settings/pages/audit-log/lib/auditData';
import { groupEntries } from '@/features/server-settings/pages/audit-log/lib/groupEntries';
import type { AuditEntry } from '@/features/server-settings/pages/audit-log/lib/types';
import { client } from '@/shared/lib/client';

export interface AuditFilter {
  userId?: string;
  action?: number;

  /** Who or what it was done to. */
  targetId?: string;
}

interface LogState {
  entries: AuditEntry[];
  users: ReadonlyMap<string, APIUser>;

  /** What came with the newest page. */
  page: Partial<APIAuditLog>;

  deletedNames: ReadonlyMap<string, string>;
  hasMore: boolean;
  isLoading: boolean;
  isLoadingMore: boolean;
  hasError: boolean;
}

const NO_FILTER: AuditFilter = {};

const EMPTY: LogState = {
  entries: [],
  users: new Map(),
  page: {},
  deletedNames: new Map(),
  hasMore: true,
  isLoading: true,
  isLoadingMore: false,
  hasError: false,
};

type Page = Awaited<ReturnType<typeof client.auditLog.getPage>>;

/** Adds older entries under the ones that are there. */
const addPage = (state: LogState, { hasMore, ...page }: Page): LogState => {
  const entries = groupEntries(page.audit_log_entries);

  return {
    entries: [...state.entries, ...entries],
    users: new Map([...state.users, ...page.users.map((user): [string, APIUser] => [user.id, user])]),
    page,
    deletedNames: new Map([...state.deletedNames, ...findDeletedNames(entries)]),
    hasMore,
    isLoading: false,
    isLoadingMore: false,
    hasError: false,
  };
};

/** The log of a server, page by page, with what its entries talk about. */
export const useAuditLog = (guild: Guild, initialFilter = NO_FILTER) => {
  const guildId = guild.id;
  const [filter, setFilter] = useState(initialFilter);
  const [state, setState] = useState(EMPTY);
  const isBusy = useRef(false);

  const load = useCallback(
    async (next: AuditFilter, before?: string) => {
      isBusy.current = true;

      try {
        const page = await client.auditLog.getPage(guildId, { ...next, before });

        setState((current) => addPage(before ? current : EMPTY, page));
      } catch {
        // Older entries can be tried again.
        setState((current) =>
          before ? { ...current, isLoadingMore: false } : { ...EMPTY, isLoading: false, hasError: true },
        );
      }

      isBusy.current = false;
    },
    [guildId],
  );

  useEffect(() => {
    // It's the first page, which shows as loading from the start.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- it's only set when the server has answered.
    void load(initialFilter);

    // eslint-disable-next-line react-hooks/exhaustive-deps -- it's only where the log starts.
  }, [load]);

  /** Starts over. While something is still loading, it does nothing. */
  const changeFilter = (changes: AuditFilter) => {
    if (isBusy.current) {
      return;
    }

    const next = { ...filter, ...changes };

    setFilter(next);
    setState((current) => ({ ...current, isLoading: true }));
    void load(next);
  };

  const loadMore = () => {
    const last = state.entries.at(-1);

    if (isBusy.current || !state.hasMore || !last) {
      return;
    }

    setState((current) => ({ ...current, isLoadingMore: true }));
    void load(filter, last.id);
  };

  const { users, page, deletedNames } = state;

  const data = useMemo(
    (): AuditData => ({
      guild,
      users,
      deletedNames,
      integrations: page.integrations ?? [],
      webhooks: page.webhooks ?? [],
      events: page.guild_scheduled_events ?? [],
      rules: page.auto_moderation_rules ?? [],
      threads: page.threads ?? [],
      commands: page.application_commands ?? [],
    }),
    [guild, users, deletedNames, page],
  );

  return { ...state, data, filter, changeFilter, loadMore };
};
