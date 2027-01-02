import { DIRECT_MESSAGES } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { showToast } from 'discord-mana';
import { client } from '@/shared/lib/client';
import { getDisplayName, type Person } from '@/shared/lib/names';

export const hideWarning = (channelId: string, warningId: string) => {
  client.privateChannels.dismissSafetyWarnings(channelId, [warningId]).catch(() => undefined);
};

/** Turns off notifications for the DM, which also hides the warning. */
export const muteStolenAccount = (channelId: string, warningId: string, user: Person) => {
  client.guilds.updateChannelSettings(DIRECT_MESSAGES, [channelId], { muted: true }).catch(() => undefined);

  showToast({
    text: intl.formatToPlainString(t.MUTED_USER_SUCCESS_TOAST, { username: getDisplayName(user) }),
    variant: 'success',
  });

  hideWarning(channelId, warningId);
};
