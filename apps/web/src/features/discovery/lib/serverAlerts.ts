import { intl, t } from '@discord/i18n';
import { defineAlert } from '@/features/modals';

export const serverAlerts = {
  tooManyServers: defineAlert(({ limit }: { limit: number }) => ({
    title: intl.string(t.TOO_MANY_USER_GUILDS_ALERT_TITLE),
    subtitle: intl.formatToPlainString(t.TOO_MANY_USER_GUILDS_ALERT_DESCRIPTION, { quantity: limit }),
  })),

  serverFull: defineAlert(() => ({
    title: intl.string(t.SERVER_IS_CURRENTLY_FULL),
    subtitle: intl.string(t.PLEASE_TRY_AGAIN_LATER),
  })),
};
