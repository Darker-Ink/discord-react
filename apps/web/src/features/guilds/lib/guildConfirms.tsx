import { intl, t } from '@discord-react/intl';
import type { APIGuild } from 'discord-api-types/v10';
import { HelpLink } from '@/shared/components/ExternalLink';
import { defineAlert, defineConfirm } from '@/features/modals';
import { helpArticle } from '@/shared/lib/helpArticle';
import { client } from '@/shared/lib/client';

const LIMITED_ACCESS_URL = helpArticle('6461420677527');

type GuildName = Pick<APIGuild, 'id' | 'name'>;

export const guildConfirms = {
  leaveGuild: defineConfirm(({ guild }: { guild: GuildName }) => ({
    title: intl.formatToPlainString(t.LEAVE_SERVER_TITLE, { name: guild.name }),
    subtitle: intl.format(t.LEAVE_SERVER_BODY, { name: guild.name }),
    confirmText: intl.string(t.LEAVE_SERVER),
    onConfirm: () => client.guilds.leave(guild.id),
  })),

  /** What's read depends on the unread channels, so the caller does it. */
  markAllAsRead: defineConfirm(({ onConfirm }: { onConfirm: () => unknown }) => ({
    title: intl.string(t.UNREADS_CONFIRM_MARK_ALL_READ_HEADER),
    subtitle: intl.string(t.UNREADS_CONFIRM_MARK_ALL_READ_DESCRIPTION),
    confirmText: intl.string(t.MARK_AS_READ),
    variant: 'primary',
    onConfirm,
  })),

  /** Only works in servers that have a channel for safety alerts. */
  reportRaid: defineConfirm(({ guildId }: { guildId: string }) => ({
    title: intl.string(t.GUILD_REPORT_RAID_MODAL_TITLE),

    // Discord asks what the raid looks like instead, with checkboxes, so there's no message for this.
    /* eslint-disable text/no-hardcoded-text */
    subtitle: (
      <>
        Is this server being raided? Discord will alert your mods.{' '}
        <HelpLink article="10989121220631">Learn more about raids</HelpLink>
      </>
    ),

    /* eslint-enable text/no-hardcoded-text */

    confirmText: intl.string(t.SUBMIT),

    variant: 'primary',
    onConfirm: () => client.incidents.reportRaid(guildId),
  })),

  limitedFeatures: defineAlert(({ guildName }: { guildName?: string }) => ({
    title: intl.string(t.GUILD_LIMITED_ACCESS_INFO_MODAL_HEADING),
    subtitle: guildName
      ? intl.format(t.GUILD_LIMITED_ACCESS_INFO_MODAL_DESCRIPTION, { guildName, helpdeskArticle: LIMITED_ACCESS_URL })
      : intl.format(t.GUILD_LIMITED_ACCESS_INFO_MODAL_DESCRIPTION_FALLBACK, { helpdeskArticle: LIMITED_ACCESS_URL }),
  })),

  unavailableGuild: defineConfirm(({ guild }: { guild: GuildName }) => ({
    title: intl.string(t.GEO_RESTRICTED_MODAL_TITLE),
    subtitle: intl.format(t.GEO_RESTRICTED_MODAL_BODY, { serverName: guild.name }),
    cancelText: intl.string(t.LEAVE_SERVER),
    confirmText: intl.string(t.OK),
    variant: 'primary',
    onCancel: () => void client.guilds.leave(guild.id),
  })),
};
