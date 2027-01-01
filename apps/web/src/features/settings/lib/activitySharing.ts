import { ActivityRestriction, getEntryGuildIds, rankUses, type Guild } from '@discord/core';
import { client } from '@/shared/lib/client';

/** A server with more members than this isn't small. */
const MAX_SMALL_GUILD_MEMBERS = 200;

/** Higher ones share with fewer people. */
const STRICTNESS: Partial<Record<ActivityRestriction, number>> = {
  [ActivityRestriction.ACTIVITY_STATUS_OFF]: 0,
  [ActivityRestriction.ACTIVITY_STATUS_ON_FOR_LARGE_GUILDS]: 1,
  [ActivityRestriction.ACTIVITY_STATUS_ON]: 2,
};

const getStrictness = (restriction: ActivityRestriction) => STRICTNESS[restriction] ?? 0;

export const isStricter = (restriction: ActivityRestriction, other: ActivityRestriction) => {
  return getStrictness(restriction) > getStrictness(other);
};

/** A new default for sharing activity, and the servers where it would change something. */
export interface SharingChange {
  isRestricting: boolean;
  guildIds: string[];
}

const getGuilds = () => {
  const { guilds } = client.stores.guilds.getState();

  return client.stores.guildList
    .getState()
    .entries.flatMap(getEntryGuildIds)
    .flatMap((id) => guilds[id] ?? []);
};

const getJoinTime = ({ joined_at: joinedAt }: Guild) => (joinedAt ? Date.parse(joinedAt) : -Infinity);

/** Null when no server is affected. */
export const getSharingChange = (from: ActivityRestriction, to: ActivityRestriction): SharingChange | null => {
  if (from === to) {
    return null;
  }

  const isRestricting = isStricter(to, from);
  const restricted = new Set(client.settings.get('activityRestrictedGuildIds'));
  const { guilds: counts } = client.stores.memberCounts.getState();
  const levels = [getStrictness(from), getStrictness(to)];

  const isAffected = ({ id }: Guild) => {
    if (restricted.has(id) === isRestricting) {
      return false;
    }

    // Only the step between everyone and small servers is about large ones.
    const areLargeAffected = levels.includes(0);
    const areSmallAffected = levels.includes(2);

    if (areLargeAffected && areSmallAffected) {
      return true;
    }

    const count = counts[id]?.total;

    return count === undefined ? isRestricting : count > MAX_SMALL_GUILD_MEMBERS === areLargeAffected;
  };

  const guildIds = getGuilds()
    .filter(isAffected)
    .sort((a, b) => getJoinTime(b) - getJoinTime(a))
    .map(({ id }) => id);

  return guildIds.length > 0 ? { isRestricting, guildIds } : null;
};

/** Changes the default, and the servers too. */
export const applySharingChange = (restriction: ActivityRestriction, { isRestricting, guildIds }: SharingChange) => {
  const restricted = client.settings.get('activityRestrictedGuildIds');

  client.settings.set('defaultGuildsActivityRestricted', restriction);

  client.settings.set(
    'activityRestrictedGuildIds',
    isRestricting
      ? Array.from(new Set([...restricted, ...guildIds]))
      : restricted.filter((id) => !guildIds.includes(id)),
  );
};

/** The servers the user opens the most come first. */
export const sortByUse = (guildIds: string[]) => {
  const ranked = rankUses(client.stores.userSettings.getState().frecency, 'place').map(({ key }) => key);

  const getRank = (id: string) => {
    const rank = ranked.indexOf(id);

    return rank === -1 ? Infinity : rank;
  };

  return guildIds.toSorted((a, b) => (getRank(a) === getRank(b) ? 0 : getRank(a) - getRank(b)));
};
