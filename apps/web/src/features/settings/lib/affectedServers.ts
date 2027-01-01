import { ActivityRestriction, getEntryGuildIds, type Guild } from '@discord/core';
import { client } from '@/shared/lib/client';

const LARGE_SERVER_SIZE = 200;

const { ACTIVITY_STATUS_OFF: EVERYWHERE, ACTIVITY_STATUS_ON_FOR_LARGE_GUILDS: IN_SMALL_SERVERS } = ActivityRestriction;

const isShared = (setting: ActivityRestriction, isLarge: boolean) => {
  return setting === EVERYWHERE || (setting === IN_SMALL_SERVERS && !isLarge);
};

export interface AffectedServers {
  /** The user shares in fewer servers than before. */
  isRestricting: boolean;

  /** The last one that was joined comes first. */
  servers: Guild[];
}

const LARGE_OR_NOT = [true, false];

const getJoinTime = ({ joined_at: joinedAt }: Guild) => new Date(joinedAt ?? 0).getTime();

export const sortByJoinTime = (servers: Guild[]) => servers.toSorted((a, b) => getJoinTime(b) - getJoinTime(a));

/** Whether fewer servers see it. */
export const isStricter = (setting: ActivityRestriction, other: ActivityRestriction) => {
  return LARGE_OR_NOT.some((isLarge) => !isShared(setting, isLarge) && isShared(other, isLarge));
};

/** The servers that aren't yet the way a new default says. New servers follow it by themselves. */
export const getAffectedServers = (before: ActivityRestriction, after: ActivityRestriction): AffectedServers | null => {
  const changedSizes = LARGE_OR_NOT.filter((isLarge) => isShared(before, isLarge) !== isShared(after, isLarge));
  const isRestricting = changedSizes.some((isLarge) => !isShared(after, isLarge));
  const restrictedIds = new Set(client.settings.get('activityRestrictedGuildIds'));
  const { guilds } = client.stores.guilds.getState();
  const { guilds: counts } = client.stores.memberCounts.getState();

  const servers = client.stores.guildList
    .getState()
    .entries.flatMap(getEntryGuildIds)
    .flatMap((id) => guilds[id] ?? [])
    .filter(({ id }) => {
      const total = counts[id]?.total;

      // To be safe, one of an unknown size stops seeing it too.
      const hasChangedSize = total === undefined ? isRestricting : changedSizes.includes(total > LARGE_SERVER_SIZE);

      return hasChangedSize && restrictedIds.has(id) !== isRestricting;
    });

  return servers.length > 0 ? { isRestricting, servers: sortByJoinTime(servers) } : null;
};

export const updateServers = ({ isRestricting, servers }: AffectedServers) => {
  const ids = servers.map(({ id }) => id);
  const others = client.settings.get('activityRestrictedGuildIds').filter((id) => !ids.includes(id));

  client.settings.set('activityRestrictedGuildIds', isRestricting ? [...others, ...ids] : others);
};
