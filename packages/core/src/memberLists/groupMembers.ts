import { MemberGroupId } from '@core/constants';
import { compareSnowflakes, getDisplayName } from '@core/lib';
import { getMemberRoles } from '@core/members';
import { getSortedRoles } from '@core/permissions';
import type { Guild, Member, MemberList, User } from '@core/types';

interface People {
  guild: Guild;
  users: Record<string, User>;
  members: Record<string, Member>;
  isOnline: (userId: string) => boolean;
}

/** The order is the one of Discord's own lists, which isn't the alphabetical one of a language. */
const compareNames = (a: string, b: string) => {
  if (a === b) {
    return 0;
  }

  return a < b ? -1 : 1;
};

/** Makes a member list for people the gateway has no list for, like the ones in a thread. */
export const groupMembers = (userIds: Iterable<string>, { guild, users, members, isOnline }: People): MemberList => {
  const getGroupId = (userId: string) => {
    return isOnline(userId)
      ? (getMemberRoles(guild, members[userId]).hoist?.id ?? MemberGroupId.Online)
      : MemberGroupId.Offline;
  };

  const people = Array.from(userIds)
    .filter((id) => id in users)
    .map((id) => ({ id, name: getDisplayName(users[id], members[id]).toLowerCase(), groupId: getGroupId(id) }))
    .sort((a, b) => compareNames(a.name, b.name) || compareSnowflakes(a.id, b.id));

  const byGroup = Map.groupBy(people, ({ groupId }) => groupId);
  const groupIds = [...getSortedRoles(guild).map(({ id }) => id), MemberGroupId.Online, MemberGroupId.Offline];

  const groups = groupIds.flatMap((id) => {
    const count = byGroup.get(id)?.length;

    return count ? [{ id, count }] : [];
  });

  const rows = groups.flatMap(({ id }) => [null, ...byGroup.get(id)!.map((person) => person.id)]);

  return { groups, rows, total: rows.length };
};
