import {
  ChannelType,
  getChannelUnread,
  getGuildUnread,
  isCategory,
  isListedPrivateChannel,
  isThread,
  RelationshipType,
  type Channel,
  type User,
} from '@discord-react/core';
import type { StatusType } from 'discord-mana';
import { navigate } from 'wouter/use-browser-location';
import { openConversation } from '@/features/dms';
import { client } from '@/shared/lib/client';
import { getPrivateChannelName } from '@/shared/lib/names';
import { getRecentChannels } from '@/shared/lib/recentChannels';
import { CHANNEL_ROUTE, getChannelPath } from '@/shared/lib/routes';
import { searchQuickSwitcher } from './quickSwitcher/searchQuickSwitcher';
import type { ChannelEntry, QuickSwitcherData, QuickSwitcherResult } from './quickSwitcher/types';
import { quickSwitcher } from './toolModals';

const { stores } = client;

const getGuildIdFromAddress = () => {
  const [, , guildId] = location.pathname.split('/');

  return location.pathname.startsWith(CHANNEL_ROUTE.split(':')[0]) ? guildId : undefined;
};

const getMentions = ({ id }: Channel) => stores.readStates.getState().readStates[id]?.mentionCount ?? 0;

const getConversations = () => {
  return Object.values(stores.channels.getState().channels).filter(isListedPrivateChannel);
};

const getUsers = (conversations: Channel[]): QuickSwitcherData['users'] => {
  const { users } = stores.users.getState();
  const { relationships } = stores.relationships.getState();
  const { members } = stores.members.getState();
  const { presences } = stores.presences.getState();
  const selfId = stores.currentUser.getState().user?.id;
  const directMessages = conversations.filter(({ type }) => type === ChannelType.DM);
  const byUser = new Map(directMessages.map((channel) => [channel.recipient_ids?.[0], channel]));

  return Object.values(users)
    .filter(({ id }) => id !== selfId)
    .map((user) => ({
      user: { ...user, nick: relationships[user.id]?.nickname },
      status: (presences[user.id]?.status ?? 'offline') as StatusType,
      mentions: byUser.has(user.id) ? getMentions(byUser.get(user.id)!) : 0,
      isFriend: relationships[user.id]?.type === RelationshipType.Friend,
      guildIds: Object.keys(members).filter((guildId) => user.id in members[guildId]),
    }));
};

const getGroups = (conversations: Channel[]): QuickSwitcherData['groups'] => {
  const { users } = stores.users.getState();

  return conversations
    .filter(({ type }) => type === ChannelType.GroupDM)
    .map((channel) => {
      const recipients = (channel.recipient_ids ?? []).flatMap((id): User | User[] => users[id] ?? []);

      return {
        group: { id: channel.id, icon: channel.icon, name: getPrivateChannelName(channel, recipients) },
        recipients,
        mentions: getMentions(channel),
      };
    });
};

/** Every server with the channels that the user can see in it. */
const getServers = () => {
  const { guilds } = stores.guilds.getState();
  const { channels } = stores.channels.getState();
  const { readStates } = stores.readStates.getState();
  const { settings } = stores.guildSettings.getState();
  const byGuild = Map.groupBy(Object.values(channels), ({ guild_id: guildId }) => guildId);

  return Object.values(guilds).map((guild) => {
    const visible = (byGuild.get(guild.id) ?? []).filter((channel) => {
      return !isCategory(channel) && !isThread(channel) && client.permissions.canView(channel);
    });

    const entries = visible.map((channel): ChannelEntry => {
      const { isUnread, isMuted, mentionCount } = getChannelUnread(
        channel,
        readStates[channel.id],
        settings[guild.id],
        guild,
      );

      return {
        channel,
        categoryName: channels[channel.parent_id ?? '']?.name ?? undefined,
        guildName: guild.name,
        isUnread: isUnread && !isMuted,
        mentions: mentionCount,
      };
    });

    const { isUnread, mentionCount } = getGuildUnread(visible, readStates, settings[guild.id], guild);

    return { guild, isUnread, mentions: mentionCount, entries };
  });
};

const getData = (): QuickSwitcherData => {
  const servers = getServers();
  const conversations = getConversations();
  const { channels, guilds } = { ...stores.channels.getState(), ...stores.guilds.getState() };

  // DMs are listed by the person they're with.
  const recentIds = getRecentChannels().flatMap((id) => {
    const channel = channels[id];

    return channel?.type === ChannelType.DM ? (channel.recipient_ids?.[0] ?? []) : id;
  });

  return {
    users: getUsers(conversations),
    groups: getGroups(conversations),
    channels: servers.flatMap(({ entries }) => entries),
    guilds: servers.map(({ entries: _entries, ...server }) => server),
    currentGuild: guilds[getGuildIdFromAddress() ?? ''] ?? null,
    recentIds,
  };
};

const goTo = (result: QuickSwitcherResult) => {
  switch (result.type) {
    case 'user':
      return openConversation(result.id);

    case 'group':
      return navigate(getChannelPath(null, result.id));

    case 'guild':
      return navigate(getChannelPath(result.id));

    default:
      return navigate(getChannelPath(result.channel.guild_id, result.id));
  }
};

/** Finds a person, channel or server to go to. */
export const openQuickSwitcher = () => {
  const data = getData();

  return quickSwitcher.open({
    search: (query) => searchQuickSwitcher(query, data),
    onSelect: (result) => void goTo(result),
  });
};
