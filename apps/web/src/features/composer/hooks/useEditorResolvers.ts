import { ChannelType, isPrivateChannel, isThread, Permissions, type Channel } from '@discord/core';
import type { EditorCustomEmoji, EditorResolvers, EmojiPickerGuild } from 'discord-mana';
import { useMemo } from 'react';
import {
  getMentionableUsers,
  searchAllUsers,
  searchChannels,
  searchOptionChannels,
  searchRoles,
  searchUsers,
} from '@/shared/lib/searchMentions';
import { useChannelGroups } from '@/shared/hooks/useChannelGroups';
import { useChannel, useGuild } from '@/shared/hooks/useEntities';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { useResolvers } from '@/shared/hooks/useResolvers';
import { getChannelIcon } from '@/shared/lib/channelIcon';
import { client } from '@/shared/lib/client';

const normalize = (name: string) => name.toLowerCase().replaceAll('_', '');

/** Everything the input suggests and turns into mentions and emojis. */
export const useEditorResolvers = (channel: Channel, emojiGuilds: EmojiPickerGuild[]): EditorResolvers => {
  const resolvers = useResolvers(channel.guild_id);
  const guild = useGuild(channel.guild_id);
  const parent = useChannel(channel.parent_id);
  const groups = useChannelGroups(channel.guild_id ?? null);
  const permissions = usePermissions(channel.id);
  const canMentionEveryone = !isPrivateChannel(channel) && permissions.can(Permissions.MentionEveryone);
  const canAddReactions = isPrivateChannel(channel) || permissions.can(Permissions.AddReactions);

  return useMemo(() => {
    const source = isThread(channel) && parent ? parent : channel;
    const channels = groups.flatMap((group) => group.channels);

    // The @everyone role has the server's id, and its own row in the list.
    const allRoles = Object.values(guild?.roles ?? {}).filter(({ id }) => id !== guild?.id);
    const roles = allRoles.filter(({ mentionable }) => mentionable || canMentionEveryone);

    const findMembers = (query: string) => {
      if (guild && query) {
        client.members.find([guild.id], query);
      }
    };

    const emojis = emojiGuilds.flatMap((emojiGuild): EditorCustomEmoji[] => {
      return emojiGuild.emojis.map((emoji) => ({ ...emoji, guildName: emojiGuild.name }));
    });

    return {
      ...resolvers,
      getRoles: () => roles,
      getChannels: () => channels,
      getMentionableUsers: () => getMentionableUsers(channel),
      canMentionEveryone: () => canMentionEveryone,
      canAddReactions: () => canAddReactions,

      searchUsers: (query) => {
        findMembers(query);

        return searchUsers(query, { channel, source, guild });
      },

      searchRoles: (query) => searchRoles(query, roles),
      searchChannels: (query) => searchChannels(query, channels),

      searchOptionUsers: (query) => {
        findMembers(query);

        return searchAllUsers(query, channel);
      },

      searchOptionRoles: (query) => searchRoles(query, allRoles),
      searchOptionChannels: (query, types) => searchOptionChannels(query, channel, types),

      getChannelIcon: (found) => {
        return guild && found.type !== ChannelType.GuildCategory && !isThread(found as Channel)
          ? getChannelIcon(found as Channel, guild, false).Icon
          : undefined;
      },

      searchEmojis: (query) => ({
        custom: emojis.filter(({ name }) => normalize(name).includes(normalize(query))),
      }),

      resolveCustomEmoji: (name) => emojis.find((emoji) => emoji.name === name),
    };
  }, [resolvers, channel, parent, guild, groups, emojiGuilds, canMentionEveryone, canAddReactions]);
};
