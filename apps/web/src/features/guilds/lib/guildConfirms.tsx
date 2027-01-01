import { HelpArticle } from '@discord/core';
import { intl, t } from '@discord/i18n';
import type { APIGuild } from 'discord-api-types/v10';
import { defineAlert, defineConfirm } from '@/features/modals';
import { helpArticle } from '@/shared/lib/helpArticle';
import { client } from '@/shared/lib/client';

type GuildName = Pick<APIGuild, 'id' | 'name'>;

export const guildConfirms = {
  leaveGuild: defineConfirm(({ guild }: { guild: GuildName }) => ({
    title: intl.formatToPlainString(t.LEAVE_SERVER_TITLE, { name: guild.name }),
    subtitle: intl.format(t.LEAVE_SERVER_BODY, { name: guild.name }),
    confirmText: intl.string(t.LEAVE_SERVER),

    // Discord closes it right away and says nothing when leaving fails.
    onConfirm: () => void client.guilds.leave(guild.id).catch(() => {}),
  })),

  /** What's read depends on the unread channels, so the caller does it. */
  markAllAsRead: defineConfirm(({ onConfirm }: { onConfirm: () => unknown }) => ({
    title: intl.string(t.UNREADS_CONFIRM_MARK_ALL_READ_HEADER),
    subtitle: intl.string(t.UNREADS_CONFIRM_MARK_ALL_READ_DESCRIPTION),
    confirmText: intl.string(t.MARK_AS_READ),
    variant: 'primary',
    onConfirm,
  })),

  limitedFeatures: defineAlert(({ guildName }: { guildName?: string }) => ({
    role: 'dialog',
    isButtonFocused: false,
    title: intl.string(t.GUILD_LIMITED_ACCESS_INFO_MODAL_HEADING),
    subtitle: guildName
      ? intl.format(t.GUILD_LIMITED_ACCESS_INFO_MODAL_DESCRIPTION, {
          guildName,
          helpdeskArticle: helpArticle(HelpArticle.LimitedAccess),
        })
      : intl.format(t.GUILD_LIMITED_ACCESS_INFO_MODAL_DESCRIPTION_FALLBACK, {
          helpdeskArticle: helpArticle(HelpArticle.LimitedAccess),
        }),
  })),

  unavailableGuild: defineConfirm(({ guild }: { guild: GuildName }) => ({
    role: 'dialog',
    title: intl.string(t.GEO_RESTRICTED_MODAL_TITLE),
    subtitle: intl.format(t.GEO_RESTRICTED_MODAL_BODY, { serverName: guild.name }),
    cancelText: intl.string(t.LEAVE_SERVER),
    confirmText: intl.string(t.OK),
    variant: 'primary',
    onCancel: () => void client.guilds.leave(guild.id),
  })),
};
