import {
  ChannelType,
  getChannelPermissions,
  isListedPrivateChannel,
  isThread,
  Permissions,
  type Channel,
  type User,
} from '@discord/core';
import { client } from '@/shared/lib/client';
import { compareLatestMessages } from '@/shared/lib/getLatestMessageId';
import type { Destination } from './destinations';

const WRITABLE_TYPES = new Set<ChannelType>([
  ChannelType.DM,
  ChannelType.GroupDM,
  ChannelType.GuildText,
  ChannelType.GuildAnnouncement,
  ChannelType.GuildVoice,
  ChannelType.GuildStageVoice,
  ChannelType.PublicThread,
  ChannelType.PrivateThread,
  ChannelType.AnnouncementThread,
]);

/** Posts can be written in these, but not messages. */
const FORUM_TYPES = new Set<ChannelType>([ChannelType.GuildForum, ChannelType.GuildMedia]);

interface DestinationOptions {
  /** On unless it's turned off. Without it, it's everything that they can read. */
  isForWriting?: boolean;
}

const { channels, currentUser, guilds, members, presences, relationships, users } = client.stores;

const getUsers = (ids: string[] = []) => {
  return ids.map((id) => users.getState().users[id]).filter((user): user is User => user !== undefined);
};

/** With the nickname they gave a friend. */
const toUserDestination = (user: User, channelId?: string): Destination => {
  const nick = relationships.getState().relationships[user.id]?.nickname;

  return { type: 'user', user: { ...user, nick }, channelId, status: presences.getState().presences[user.id]?.status };
};

const toPrivateDestination = (channel: Channel): Destination | null => {
  const recipients = getUsers(channel.recipient_ids);

  if (channel.type === ChannelType.GroupDM) {
    return { type: 'group', channel, recipients };
  }

  const [user] = recipients;

  if (!user || user.system) {
    return null;
  }

  return toUserDestination(user, channel.id);
};

const toChannelDestination = (channel: Channel, isForWriting: boolean): Destination | null => {
  const guild = guilds.getState().guilds[channel.guild_id ?? ''];
  const parent = channels.getState().channels[channel.parent_id ?? ''];
  const userId = currentUser.getState().user?.id ?? '';
  const isInChannel = isThread(channel);
  const source = isInChannel ? parent : channel;

  if (!guild || !source) {
    return null;
  }

  const permissions = getChannelPermissions(guild, source, members.getState().members[guild.id]?.[userId], userId);
  const writing = isInChannel ? Permissions.SendMessagesInThreads : Permissions.SendMessages;
  const needed = Permissions.ViewChannel | (isForWriting ? writing : 0n);

  if ((permissions & needed) !== needed) {
    return null;
  }

  return { type: 'channel', channel, guild, permissions, parent: isInChannel ? parent : undefined };
};

const toDestination = (channel: Channel, isForWriting: boolean) => {
  if (!WRITABLE_TYPES.has(channel.type) && (isForWriting || !FORUM_TYPES.has(channel.type))) {
    return null;
  }

  if (channel.guild_id) {
    return toChannelDestination(channel, isForWriting);
  }

  return isListedPrivateChannel(channel) ? toPrivateDestination(channel) : null;
};

/** People who deleted their account keep a name like this. */
const DELETED_USERNAME = /^deleted_user_[0-9a-f]{12}$/;

/** Everywhere the user can write: channels and DMs with the newest message first, then everyone else they know of. */
export const getDestinations = ({ isForWriting = true }: DestinationOptions = {}): Destination[] => {
  const known = Object.values(channels.getState().channels).toSorted(compareLatestMessages);
  const destinations = known.flatMap((channel) => toDestination(channel, isForWriting) ?? []);
  const withDirectMessage = new Set(destinations.map((entry) => (entry.type === 'user' ? entry.user.id : undefined)));

  const others = Object.values(users.getState().users).filter(({ id, system, username }) => {
    return (
      id !== currentUser.getState().user?.id &&
      !system &&
      !withDirectMessage.has(id) &&
      !DELETED_USERNAME.test(username)
    );
  });

  return [...destinations, ...others.map((user) => toUserDestination(user))];
};
