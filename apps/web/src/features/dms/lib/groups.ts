import type { Person } from '@/shared/lib/userNames';
import { getDisplayName } from '@/shared/lib/userNames';

/** The most people a group can have, with the current user. */
export const GROUP_LIMIT = 10;

/** A group chat. The recipients are everyone but the current user. */
export interface GroupSummary {
  id: string;
  name?: string | null;
  icon?: string | null;
  recipients: Person[];
  last_message_id?: string | null;
}

export const getDefaultGroupName = (people: Person[]) => people.map(getDisplayName).join(', ') || 'Unnamed';

export const getGroupName = ({ name, recipients }: Pick<GroupSummary, 'name' | 'recipients'>) => {
  return name || getDefaultGroupName(recipients);
};

export const getGroupIconUrl = ({ id, icon }: Pick<GroupSummary, 'id' | 'icon'>, size: number) => {
  return icon ? `https://cdn.discordapp.com/channel-icons/${id}/${icon}.webp?size=${size}` : null;
};

const DISCORD_EPOCH = 1420070400000;

/** When the last message was sent, or the group was made when it has none. */
export const getLastActivity = ({ id, last_message_id }: Pick<GroupSummary, 'id' | 'last_message_id'>) => {
  return Number(BigInt(last_message_id ?? id) >> 22n) + DISCORD_EPOCH;
};

/** The groups with exactly these people in them. */
export const findSameGroups = (groups: GroupSummary[], userIds: string[]) => {
  const wanted = new Set(userIds);

  return groups.filter(({ recipients }) => {
    return recipients.length === wanted.size && recipients.every(({ id }) => wanted.has(id));
  });
};
