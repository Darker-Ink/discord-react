import type { Guild } from '@discord/core';
import { t, type PlainMessage } from '@discord/i18n';

export type ServerOrder = 'server-order' | 'recently-joined' | 'activity-sharing-on' | 'activity-sharing-off';

/** The names of the orders, as they are in the menu. */
export const SERVER_ORDERS: Record<ServerOrder, PlainMessage> = {
  'server-order': t.SERVER_ORDER,
  'recently-joined': t.SEARCH_NEWEST,
  'activity-sharing-on': t.ACTIVITY_SHARING_ACTIVITY_STATUS_ON,
  'activity-sharing-off': t.ACTIVITY_SHARING_ACTIVITY_STATUS_OFF,
};

const getJoinTime = ({ joined_at: joinedAt }: Guild) => new Date(joinedAt ?? 0).getTime();

export const sortByJoinTime = (servers: Guild[]) => servers.toSorted((a, b) => getJoinTime(b) - getJoinTime(a));

/** `restrictedIds` are the servers that don't see what the user is doing. */
export const sortServers = (servers: Guild[], order: ServerOrder, restrictedIds: string[]) => {
  const isRestricted = ({ id }: Guild) => Number(restrictedIds.includes(id));

  switch (order) {
    case 'recently-joined':
      return sortByJoinTime(servers);

    case 'activity-sharing-on':
      return servers.toSorted((a, b) => isRestricted(a) - isRestricted(b));

    case 'activity-sharing-off':
      return servers.toSorted((a, b) => isRestricted(b) - isRestricted(a));

    default:
      return servers;
  }
};
