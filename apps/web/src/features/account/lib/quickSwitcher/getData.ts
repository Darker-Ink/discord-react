import {
  ChannelType,
  getRecentDrafts,
  groupChannels,
  isActiveThread,
  isBlockedOrIgnored,
  isFriend,
  isListedPrivateChannel,
  isMobileOnline,
  isNewer,
  isThread,
  isVocal,
  Permissions,
  rankUses,
  type Channel,
  type Guild,
  type User,
} from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { SettingsIcon, type StatusType } from 'discord-mana';
import { client } from '@/shared/lib/client';
import { getChannel, getGuild } from '@/shared/lib/guildData';
import { getPrivateChannelName } from '@/shared/lib/names';
import { getRecentChannels } from '@/shared/lib/recentChannels';
import { getOpenChannelId, getOpenGuildId } from '@/shared/lib/routes';
import { readLink } from './readLink';
import type { ChannelEntry, QuickSwitcherData, UserEntry } from './types';

const { stores } = client;

const getReadState = (channelId: string) => stores.readStates.getState().readStates.get(channelId);

const getPrivateChannels = () => Object.values(stores.channels.getState().channels).filter(isListedPrivateChannel);

/** Everyone that the client knows, also people who are only in the same server. */
const getUsers = (): UserEntry[] => {
  const { users } = stores.users.getState();
  const { members } = stores.members.getState();
  const { presences } = stores.presences.getState();
  const { directMessageIds } = stores.privateChannels.getState();
  const relationships = stores.relationships.getState();
  const selfId = stores.currentUser.getState().user?.id;
  const guilds = Object.entries(members);

  return Object.values(users)
    .filter(({ id }) => id !== selfId && !isBlockedOrIgnored(relationships, id))
    .map((user) => {
      const { id } = user;
      const directMessageId = directMessageIds[id];
      const shared = guilds.filter(([, guildMembers]) => id in guildMembers);

      return {
        user: { ...user, nick: relationships.relationships[id]?.nickname },
        status: (presences[id]?.status ?? 'offline') as StatusType,
        isMobile: isMobileOnline(presences[id]?.client_status),
        mentions: getReadState(directMessageId)?.mentionCount ?? 0,
        isFriend: isFriend(relationships, id),
        directMessageId,
        guildNicks: Object.fromEntries(shared.map(([guildId, guildMembers]) => [guildId, guildMembers[id].nick])),
      };
    });
};

const getGroups = (): QuickSwitcherData['groups'] => {
  const { users } = stores.users.getState();
  const { relationships } = stores.relationships.getState();
  const { presences } = stores.presences.getState();

  return getPrivateChannels()
    .filter(({ type }) => type === ChannelType.GroupDM)
    .map((channel) => {
      const recipientIds = channel.recipient_ids ?? [];
      const recipients = recipientIds.flatMap((id): User | User[] => users[id] ?? []);

      return {
        group: { id: channel.id, icon: channel.icon, name: getPrivateChannelName(channel, recipients) },
        recipients: recipients.map((user) => ({ ...user, nick: relationships[user.id]?.nickname })),
        status: recipientIds.some((id) => presences[id]?.status === 'online') ? 'online' : undefined,
        mentions: getReadState(channel.id)?.mentionCount ?? 0,
      };
    });
};

const getVoiceUsers = ({ id, guild_id: guildId = '' }: Channel) => {
  const { users } = stores.users.getState();
  const states = Object.entries(stores.voiceStates.getState().voiceStates[guildId] ?? {});

  return states.filter(([, state]) => state.channel_id === id).flatMap(([userId]) => users[userId] ?? []);
};

/** Voice channels are only there for people who can join them. */
const canOpen = (channel: Channel) => {
  const access = isVocal(channel) ? Permissions.ViewChannel | Permissions.Connect : Permissions.ViewChannel;

  return client.permissions.canInChannel(channel.id, access);
};

/** In the order of the channel list, and then the threads that the user is in. */
const getGuildChannels = ({ id, name: guildName }: Guild): ChannelEntry[] => {
  const { channels, byGuild } = stores.channels.getState();
  const all = Object.values(byGuild[id] ?? {});
  const unreads = stores.guildUnreads.getState().unreads[id]?.channels ?? {};
  const listed = groupChannels(all).flatMap(({ channels: inside }) => inside);
  const threads = all.filter((channel) => isThread(channel) && isActiveThread(channel) && channel.member);

  return [...listed, ...threads].filter(canOpen).map((channel) => {
    const unread = unreads[channel.id];

    return {
      channel,
      guildName,
      categoryName: channels[channel.parent_id ?? '']?.name ?? undefined,
      isUnread: unread?.isUnread && !client.unreads.isMutedAnywhere(channel),
      mentions: unread?.mentionCount,
      isLowImportance: unread?.isLowImportance,
      voiceUsers: isVocal(channel) ? getVoiceUsers(channel) : undefined,
    };
  });
};

/** DMs are listed by the person they're with. */
const toEntryId = (channelId: string) => {
  const channel = getChannel(channelId);

  return channel?.type === ChannelType.DM ? (channel.recipient_ids?.[0] ?? channelId) : channelId;
};

const getMentionIds = () => {
  return [...stores.readStates.getState().readStates]
    .filter(([channelId, { mentionCount }]) => mentionCount > 0 && getChannel(channelId))
    .toSorted(([, a], [, b]) => (isNewer(a.latestId, b.latestId) ? -1 : 1))
    .map(([channelId]) => toEntryId(channelId));
};

const getDraftIds = () => {
  return getRecentDrafts(stores.drafts.getState())
    .filter(({ channelId }) => client.permissions.canInChannel(channelId, Permissions.SendMessages))
    .map(({ channelId }) => toEntryId(channelId));
};

const getRecentAuthorIds = (channelId = '') => {
  const { messages = [] } = stores.messages.getState().histories[channelId] ?? {};
  const people = messages.filter(({ webhook_id: webhookId }) => !webhookId);

  return [...new Set(people.toReversed().map(({ author }) => author.id))];
};

const getUses = () => {
  const ranked = rankUses(stores.userSettings.getState().frecency, 'place');

  return Object.fromEntries(ranked.map(({ key, frecency }) => [key, frecency]));
};

/** Everything that the user can go to right now. */
export const getData = (): QuickSwitcherData => {
  const guilds = Object.values(stores.guilds.getState().guilds);
  const { unreads } = stores.guildUnreads.getState();
  const openChannelId = getOpenChannelId();

  return {
    users: getUsers(),
    groups: getGroups(),
    channels: guilds.flatMap(getGuildChannels),
    guilds: guilds.map((guild) => ({ guild, isUnread: unreads[guild.id]?.isUnread })),
    pages: [{ page: { id: 'settings', name: intl.string(t.SETTINGS) }, Icon: SettingsIcon }],
    currentGuild: getGuild(getOpenGuildId()) ?? null,
    currentChannelId: openChannelId && toEntryId(openChannelId),
    recentIds: getRecentChannels().map(toEntryId),
    draftIds: getDraftIds(),
    mentionIds: getMentionIds(),
    recentAuthorIds: getRecentAuthorIds(openChannelId),
    uses: getUses(),
    readLink,
  };
};
