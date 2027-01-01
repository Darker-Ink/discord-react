import { getSnowflakeTime } from '@discord-react/core';
import { getPrivateChannelName, type Person } from '@/shared/lib/names';

/** The most people a group can have, with the current user. */
export const GROUP_LIMIT = 10;

/** A group chat. The recipients are everyone but the current user. */
export interface GroupSummary {
  id: string;
  name?: string | null;
  icon?: string | null;
  recipients: Person[];
  latestMessageId?: string;

  /** An app made it and decides who's in it. */
  managed?: boolean;
}

export const getDefaultGroupName = (people: Person[]) => getPrivateChannelName({}, people);

export const getGroupName = (group: Pick<GroupSummary, 'name' | 'recipients'>) => {
  return getPrivateChannelName(group, group.recipients);
};

/** When the last message was sent, or the group was made when it has none. */
export const getLastActivity = ({ id, latestMessageId = id }: Pick<GroupSummary, 'id' | 'latestMessageId'>) => {
  return getSnowflakeTime(latestMessageId);
};

/** The groups with exactly these people in them. */
export const findSameGroups = (groups: GroupSummary[], userIds: string[]) => {
  const wanted = new Set(userIds);

  return groups.filter(({ recipients }) => {
    return recipients.length === wanted.size && recipients.every(({ id }) => wanted.has(id));
  });
};
