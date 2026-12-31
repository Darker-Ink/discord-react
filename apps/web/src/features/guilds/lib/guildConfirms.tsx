import type { APIGuild } from 'discord-api-types/v10';
import { Anchor } from 'discord-mana';
import { defineAlert, defineConfirm } from '@/features/modals';
import { helpArticle } from '@/shared/lib/helpArticle';
import { leaveGuild, reportRaid } from './actions';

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
    onConfirm: () => leaveGuild(guild.id),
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
        <Anchor href={helpArticle('10989121220631')} target="_blank">
          Learn more about raids
        </Anchor>
      </>
    ),
    confirmText: 'Submit',
    variant: 'primary',
    onConfirm: () => reportRaid(guildId),
  })),

  limitedFeatures: defineAlert(({ guildName = 'This server' }: { guildName?: string }) => ({
    title: "This server's features are limited",
    subtitle: (
      <>
        {guildName} has temporarily lost access to some Discord features because it broke Discord's rules for servers.
        Please see the{' '}
        <Anchor href={helpArticle('6461420677527')} target="_blank">
          Help Center
        </Anchor>{' '}
        for more information.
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
    onCancel: () => void leaveGuild(guild.id),
  })),
};
