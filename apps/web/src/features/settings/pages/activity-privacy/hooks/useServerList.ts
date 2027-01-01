import { useState } from 'react';
import { useOrderedGuilds } from '@/features/guild-list';
import { accountSetting } from '@/features/settings/lib/values';
import { sortServers, type ServerOrder } from '@/features/settings/pages/activity-privacy/lib/sortServers';

const restriction = accountSetting('activityRestrictedGuildIds');

/** The user's servers, and which of them see what the user is doing. */
export const useServerList = () => {
  const servers = useOrderedGuilds();
  const restrictedIds = restriction.useValue();
  const [query, setQuery] = useState('');
  const [order, setOrder] = useState<ServerOrder>('server-order');

  // A server stays where it is when its switch changes.
  const [sortedIds, setSortedIds] = useState(() => servers.map(({ id }) => id));

  const shown = sortedIds
    .flatMap((id) => servers.find((server) => server.id === id) ?? [])
    .filter(({ name }) => name.toLowerCase().includes(query.toLowerCase()));

  return {
    servers: shown,
    query,
    setQuery,
    order,

    sort: (next: ServerOrder) => {
      setOrder(next);
      setSortedIds(sortServers(servers, next, restrictedIds).map(({ id }) => id));
    },

    isSharedWith: (serverId: string) => !restrictedIds.includes(serverId),

    setSharedWith: (serverId: string, isShared: boolean) => {
      const others = restrictedIds.filter((id) => id !== serverId);

      restriction.setValue(isShared ? others : [...others, serverId]);
    },

    hasRestricted: restrictedIds.length > 0,

    toggleAll: () => restriction.setValue(restrictedIds.length > 0 ? [] : servers.map(({ id }) => id)),
  };
};

export type ServerList = ReturnType<typeof useServerList>;
