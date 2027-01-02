import { ChannelType, isListedPrivateChannel, type Channel, type User } from '@discord/core';
import { inviteModals } from '@/features/invites/modals';
import { client } from '@/shared/lib/client';
import { getLatestMessageId } from '@/shared/lib/getLatestMessageId';
import type { Person } from '@/shared/lib/names';
import { dmModals } from '@/features/dms/modals';
import type { GroupSummary } from './groups';

const getPeople = (userIds: string[]): Person[] => {
  const { users } = client.stores.users.getState();

  return userIds.map((id) => users[id]).filter((user): user is User => user !== undefined);
};

const summarize = ({ id, name, icon, recipient_ids: ids = [], managed }: Channel): GroupSummary => ({
  id,
  name,
  icon,
  latestMessageId: getLatestMessageId({ id }),
  recipients: getPeople(ids),
  managed,
});

const getGroups = () => {
  const channels = Object.values(client.stores.channels.getState().channels);

  return channels
    .filter((channel) => channel.type === ChannelType.GroupDM && isListedPrivateChannel(channel))
    .map(summarize);
};

/** Starts a DM or a group. */
export const openNewMessage = () => dmModals.conversation.open({ groups: getGroups() });

/** Adds friends to a group, or makes one out of a DM. */
export const openAddPeople = (channel: Channel) => {
  const conversation = { ...summarize(channel), isGroup: channel.type === ChannelType.GroupDM };

  return dmModals.conversation.open({ groups: getGroups(), conversation });
};

export const openEditGroup = (channel: Channel) => dmModals.editGroup.open({ group: summarize(channel) });

export const openLeaveGroup = (channel: Channel, options?: { isSilent?: boolean }) => {
  return dmModals.leaveGroup.open({ group: summarize(channel), ...options });
};

export const openInviteList = (channel: Channel) => inviteModals.inviteList.open({ channelId: channel.id });

/** Leaves several groups at once that have been quiet for long. */
export const openCleanUpGroups = () => dmModals.cleanUpGroups.open({ groups: getGroups() });
