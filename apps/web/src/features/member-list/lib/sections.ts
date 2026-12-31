import { MemberGroupId, type Guild, type MemberListGroup } from '@discord-react/core';

export interface MemberSection extends MemberListGroup {
  title: string;

  /** Where its first person is in the list's rows. */
  firstRow: number;
}

const getTitle = (id: string, guild: Guild) => {
  switch (id) {
    case MemberGroupId.Online:
      return 'Online';

    case MemberGroupId.Offline:
      return 'Offline';

    default:
      return guild.roles[id]?.name ?? '';
  }
};

export const getSections = (groups: MemberListGroup[], guild: Guild): MemberSection[] => {
  // Every group has a row for its header.
  let nextRow = 0;

  return groups.map(({ id, count }) => {
    const firstRow = nextRow + 1;

    nextRow = firstRow + count;

    return { id, count, firstRow, title: getTitle(id, guild) };
  });
};
