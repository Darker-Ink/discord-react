import type { APIGuild } from 'discord-api-types/v10';
import { HelpLink } from '@/shared/components/ExternalLink';
import { defineAlert, defineConfirm } from '@/features/modals';
import { client } from '@/shared/lib/client';

type GuildName = Pick<APIGuild, 'id' | 'name'>;

export const guildConfirms = {
  leaveGuild: defineConfirm(({ guild }: { guild: GuildName }) => ({
    title: `Leave '${guild.name}'`,
    subtitle: (
      <>
        Are you sure you want to leave <strong>{guild.name}</strong>? You won't be able to rejoin this server unless you
        are re-invited.
      </>
    ),
    confirmText: 'Leave Server',
    onConfirm: () => client.guilds.leave(guild.id),
  })),

  /** What's read depends on the unread channels, so the caller does it. */
  markAllAsRead: defineConfirm(({ onConfirm }: { onConfirm: () => unknown }) => ({
    title: 'Mark all as read?',
    subtitle: 'This will mark all your unmuted channels as read. Are you sure you want to continue?',
    confirmText: 'Mark As Read',
    variant: 'primary',
    onConfirm,
  })),

  /** Only works in servers that have a channel for safety alerts. */
  reportRaid: defineConfirm(({ guildId }: { guildId: string }) => ({
    title: 'Report a Raid',
    subtitle: (
      <>
        Is this server being raided? Discord will alert your mods.{' '}
        <HelpLink article="10989121220631">Learn more about raids</HelpLink>
      </>
    ),
    confirmText: 'Submit',
    variant: 'primary',
    onConfirm: () => client.incidents.reportRaid(guildId),
  })),

  limitedFeatures: defineAlert(({ guildName = 'This server' }: { guildName?: string }) => ({
    title: "This server's features are limited",
    subtitle: (
      <>
        {guildName} has temporarily lost access to some Discord features because it broke Discord's rules for servers.
        Please see the <HelpLink article="6461420677527">Help Center</HelpLink> for more information.
      </>
    ),
  })),

  unavailableGuild: defineConfirm(({ guild }: { guild: GuildName }) => ({
    title: 'Server Unavailable',
    subtitle: (
      <>
        <strong>{guild.name}</strong> is not available in your region.
      </>
    ),
    cancelText: 'Leave Server',
    confirmText: 'OK',
    variant: 'primary',
    onCancel: () => void client.guilds.leave(guild.id),
  })),
};
