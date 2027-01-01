import type { SavedAccount } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { showToast } from 'discord-mana';
import { navigate } from 'wouter/use-browser-location';
import { accounts } from '@/shared/lib/accounts';
import { client } from '@/shared/lib/client';
import { DIRECT_MESSAGES, getChannelPath, getOpenChannelId } from '@/shared/lib/routes';
import { addAccountModal, manageAccounts } from './toolModals';

/** What was open the last time, if it's still there. */
const openLastChannel = (channelId: string | undefined) => {
  const channel = channelId ? client.stores.channels.getState().channels[channelId] : undefined;

  navigate(channel ? getChannelPath(channel.guild_id, channel.id) : getChannelPath(DIRECT_MESSAGES), { replace: true });
};

/** Says how it went, once Discord knows who is there. */
const followSwitch = ({ username, lastChannelId }: SavedAccount) => {
  const stopReady = client.subscribe('READY', () => {
    stop();
    openLastChannel(lastChannelId);

    showToast({
      text: intl.formatToPlainString(t.SWITCH_ACCOUNTS_TOAST_LOGIN_SUCCESS, { username }),
      variant: 'success',
    });
  });

  const stopLogout = client.subscribe('LOGOUT', () => {
    stop();
    showToast({ text: intl.string(t.SWITCH_ACCOUNTS_TOAST_LOGIN_ERROR), variant: 'critical' });
  });

  const stop = () => {
    stopReady();
    stopLogout();
  };
};

export const addAccount = () => {
  // The login replaces the account that's open, so what it just changed has to be saved.
  void client.settings.flush();
  void addAccountModal.open({ onBack: () => void manageAccounts.open({}) });
};

/** Opens another account. One that was logged out in the meantime has to log in again. */
export const switchAccount = async (userId: string) => {
  const account = accounts.store.getState().accounts.find(({ id }) => id === userId);

  if (!account || !(await accounts.switchTo(userId, getOpenChannelId()))) {
    addAccount();

    return;
  }

  followSwitch(account);
};
