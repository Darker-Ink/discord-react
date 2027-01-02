import type { Guild, GuildIncidents } from '@discord/core';
import { intl, t } from '@discord/i18n';

const DATE_FORMAT = { month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit' } as const;

export const formatIncidentTime = (time: number) => new Date(time).toLocaleString(intl.currentLocale, DATE_FORMAT);

/** What's paused, and until when. */
export const getPauseTexts = ({ name }: Guild, { dmsPausedUntil, invitesPausedUntil }: GuildIncidents) => {
  const values = { guildName: name, time: formatIncidentTime(dmsPausedUntil ?? invitesPausedUntil ?? 0) };

  if (dmsPausedUntil && invitesPausedUntil) {
    return {
      title: intl.string(t.MEMBER_SAFETY_DM_AND_INVITES_PAUSED_HEADER),
      note: intl.formatToPlainString(t.GUILD_ANTIRAID_PAUSE_DMS_AND_JOINS_NAGBAR_MESSAGE_NEW, values),
    };
  }

  return dmsPausedUntil
    ? {
        title: intl.string(t.MEMBER_SAFETY_DM_PAUSED_HEADER),
        note: intl.formatToPlainString(t.GUILD_ANTIRAID_PAUSE_DMS_NAGBAR_MESSAGE_NEW, values),
      }
    : {
        title: intl.string(t.MEMBER_SAFETY_INVITES_PAUSED_HEADER),
        note: intl.formatToPlainString(t.GUILD_ANTIRAID_PAUSE_JOINS_NAGBAR_MESSAGE_NEW, values),
      };
};
