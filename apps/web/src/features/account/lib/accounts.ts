import type { SavedAccount } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { showToast } from 'discord-mana';
import { logInTo } from '@/features/servers';
import { navigate } from 'wouter/use-browser-location';
import { accounts } from '@/shared/lib/accounts';
import { client } from '@/shared/lib/client';
import { DIRECT_MESSAGES, getChannelPath, getOpenChannelId } from '@/shared/lib/routes';
import { addAccountModal, manageAccounts } from './toolModals';

/** The account that opens after the page has loaded for it. */
const SWITCHED_KEY = 'discord-react:switched-to';

const findAccount = (key: string | null) => accounts.store.getState().accounts.find((account) => account.key === key);

/** What was open the last time, if it's still there. */
const openLastChannel = (channelId: string | undefined) => {
  const channel = channelId ? client.stores.channels.getState().channels[channelId] : undefined;

  navigate(channel ? getChannelPath(channel.guild_id, channel.id) : getChannelPath(DIRECT_MESSAGES), { replace: true });
};

/** Says how it went, once Discord knows who is there. Returns a function that stops waiting for it. */
const followSwitch = (key: string) => {
  const stopReady = client.subscribe('READY', ({ user }) => {
    stop();
    openLastChannel(findAccount(key)?.lastChannelId);

    showToast({
      text: intl.formatToPlainString(t.SWITCH_ACCOUNTS_TOAST_LOGIN_SUCCESS, { username: user.username }),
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

  return stop;
};

export const addAccount = () => {
  // The login replaces the account that's open, so what it just changed has to be saved.
  void client.settings.flush();
  void addAccountModal.open({ onBack: () => void manageAccounts.open({}) });
};

/** Logs in to an account that's in the list, at the server where it is. `openLogin` is for the one that's used now. */
export const logInAgain = (account: SavedAccount | undefined, openLogin: () => void = addAccount) => {
  if (!account || accounts.isHere(account)) {
    openLogin();
  } else {
    void logInTo(account.server ?? null);
  }
};

/** Opens another account. One that was logged out in the meantime has to log in again. */
export const switchAccount = async (key: string) => {
  const account = findAccount(key);

  if (account && !accounts.isHere(account)) {
    sessionStorage.setItem(SWITCHED_KEY, key);
  }

  if (!account || !(await accounts.switchTo(key, getOpenChannelId()))) {
    sessionStorage.removeItem(SWITCHED_KEY);
    logInAgain(account);

    return;
  }

  if (accounts.isHere(account)) {
    followSwitch(key);
  }
};

/**
 * Goes on with a switch to another server. Call it before the session starts, because that can already have an answer
 * from the server. Returns a function for when there's nobody to log in.
 */
export const finishSwitch = () => {
  const key = sessionStorage.getItem(SWITCHED_KEY);

  sessionStorage.removeItem(SWITCHED_KEY);

  return key ? followSwitch(key) : undefined;
};
