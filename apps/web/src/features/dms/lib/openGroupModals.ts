import { ChannelType, isListedPrivateChannel, RelationshipType, type Channel, type User } from '@discord-react/core';
import { navigate } from 'wouter/use-browser-location';
import { inviteModals } from '@/features/invites/modals';
import { client } from '@/shared/lib/client';
import { getLatestMessageId } from '@/shared/lib/getLatestMessageId';
import type { Person } from '@/shared/lib/names';
import { getChannelPath } from '@/shared/lib/routes';
import { dmModals } from '@/features/dms/modals';
import type { GroupSummary } from './groups';

const getPeople = (userIds: string[]): Person[] => {
  const { users } = client.stores.users.getState();

  return userIds.map((id) => users[id]).filter((user): user is User => user !== undefined);
};

const getFriends = (): Person[] => {
  const { relationships } = client.stores.relationships.getState();
  const friends = Object.values(relationships).filter(({ type }) => type === RelationshipType.Friend);

  return getPeople(friends.map(({ id }) => id)).map((user) => ({
    ...user,
    nick: relationships[user.id]?.nickname,
  }));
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

const openChannel = (channelId: string) => navigate(getChannelPath(null, channelId));

const getOptions = () => ({ friends: getFriends(), groups: getGroups(), onOpenConversation: openChannel });

/** Starts a DM or a group. */
export const openNewMessage = () => dmModals.addToGroup.open(getOptions());

/** Adds friends to a group, or makes one out of a DM. */
export const openAddPeople = (channel: Channel) => {
  const conversation = { ...summarize(channel), isGroup: channel.type === ChannelType.GroupDM };

  return dmModals.addToGroup.open({ ...getOptions(), conversation });
};

export const openEditGroup = (channel: Channel) => dmModals.editGroup.open({ group: summarize(channel) });

export const openLeaveGroup = (channel: Channel) => dmModals.leaveGroup.open({ group: summarize(channel) });

export const openInviteList = (channel: Channel) => inviteModals.inviteList.open({ channelId: channel.id });
