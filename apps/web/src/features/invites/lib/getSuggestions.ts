import { ChannelType, isListedPrivateChannel, RelationshipType, type Channel } from '@discord-react/core';
import { client } from '@/shared/lib/client';
import { compareLatestMessages } from '@/shared/lib/getLatestMessageId';
import { getPerson } from '@/shared/lib/guildData';
import type { InviteSuggestion, UserSuggestion } from './suggestions';

const { channels, members, presences, relationships } = client.stores;

const toUserSuggestion = (userId: string, guildId: string): UserSuggestion[] => {
  const user = getPerson(userId);

  if (!user || user.bot || user.system) {
    return [];
  }

  return [
    {
      type: 'user',
      user,
      status: presences.getState().presences[userId]?.status,
      isMember: userId in (members.getState().members[guildId] ?? {}),
    },
  ];
};

const toSuggestion = (channel: Channel, guildId: string): InviteSuggestion[] => {
  const recipientIds = channel.recipient_ids ?? [];

  if (channel.type !== ChannelType.GroupDM) {
    return recipientIds.flatMap((id) => toUserSuggestion(id, guildId));
  }

  return [{ type: 'group', group: { ...channel, recipients: recipientIds.flatMap((id) => getPerson(id) ?? []) } }];
};

/** Who to list for an invite: the latest conversations first, then friends without one. */
export const getSuggestions = (guildId: string): InviteSuggestion[] => {
  const conversations = Object.values(channels.getState().channels)
    .filter(isListedPrivateChannel)
    .toSorted(compareLatestMessages)
    .flatMap((channel) => toSuggestion(channel, guildId));

  const knownIds = new Set(conversations.map((suggestion) => suggestion.type === 'user' && suggestion.user.id));

  const friends = Object.values(relationships.getState().relationships)
    .filter(({ id, type }) => type === RelationshipType.Friend && !knownIds.has(id))
    .flatMap(({ id }) => toUserSuggestion(id, guildId));

  return [...conversations, ...friends];
};
