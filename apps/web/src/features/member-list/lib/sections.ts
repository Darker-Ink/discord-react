import {
  getMemberListSections,
  MemberGroupId,
  type Guild,
  type MemberListGroup,
  type MemberListSection,
} from '@discord-react/core';
import { intl, t } from '@discord-react/intl';

export interface MemberSection extends MemberListSection {
  title: string;
}

const getTitle = (id: string, guild: Guild) => {
  switch (id) {
    case MemberGroupId.Online:
      return intl.string(t.STATUS_ONLINE);

    case MemberGroupId.Offline:
      return intl.string(t.STATUS_OFFLINE);

    default:
      return guild.roles[id]?.name ?? '';
  }
};

export const getSections = (groups: MemberListGroup[], guild: Guild): MemberSection[] => {
  return getMemberListSections(groups).map((section) => ({ ...section, title: getTitle(section.id, guild) }));
};
