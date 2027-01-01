import { ChannelType, GuildFeature, hasGuildFeature, Permissions } from '@discord/core';
import type { APIOverwrite } from 'discord-api-types/v10';
import { getDiscordPermissionSections, usePermissionsI18n, type DiscordChannelType } from 'discord-mana';
import { useOpenChannel } from '@/features/channel-settings/hooks/useOpenChannel';
import { openServerSettings } from '@/features/server-settings';
import { closeLayer } from '@/features/settings';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';

const CHANNEL_TYPES: Partial<Record<ChannelType, DiscordChannelType>> = {
  [ChannelType.GuildText]: 'GUILD_TEXT',
  [ChannelType.GuildVoice]: 'GUILD_VOICE',
  [ChannelType.GuildCategory]: 'GUILD_CATEGORY',
  [ChannelType.GuildAnnouncement]: 'GUILD_ANNOUNCEMENT',
  [ChannelType.GuildStageVoice]: 'GUILD_STAGE_VOICE',
  [ChannelType.GuildForum]: 'GUILD_FORUM',
  [ChannelType.GuildMedia]: 'GUILD_MEDIA',
};

/** The permissions that someone can have in this type of channel, with texts about it. */
export const useOverwriteSections = ({ id, deny }: APIOverwrite) => {
  const { channel, guild } = useOpenChannel();
  const text = usePermissionsI18n();
  const { can } = useGuildPermissions(guild.id);
  const isDenied = (permission: bigint) => (BigInt(deny) & permission) !== 0n;

  const openAutoMod = () => {
    closeLayer();
    openServerSettings(guild.id, 'automod');
  };

  return getDiscordPermissionSections(
    {
      channelType: CHANNEL_TYPES[channel.type],
      everyone: id === guild.id,
      community: hasGuildFeature(guild, GuildFeature.Community),
      verified: hasGuildFeature(guild, GuildFeature.Verified),
      createPostsDisabled: isDenied(Permissions.SendMessages),
      sendMessagesDisabled: isDenied(Permissions.SendMessages),
      readMessageHistoryDisabled: isDenied(Permissions.ReadMessageHistory),
      onSetUpAutomod: can(Permissions.ManageGuild) ? openAutoMod : undefined,
    },
    text,
  );
};
