import { intl, t } from '@discord-react/intl';
import { showToast } from 'discord-mana';
import { navigate } from 'wouter/use-browser-location';
import { accounts } from '@/shared/lib/accounts';
import { client } from '@/shared/lib/client';
import { DIRECT_MESSAGES, getChannelPath } from '@/shared/lib/routes';
import { accountSwitcher, addAccountModal } from './toolModals';

/** Says how it went, once Discord knows who is there. */
const reportSwitch = (username: string) => {
  const stopReady = client.subscribe('READY', () => {
    stop();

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

const addAccount = () => {
  // The login replaces the account that's open, so what it just changed has to be saved.
  void client.settings.flush();
  void addAccountModal.open({ onBack: openAccountSwitcher });
};

/** Opens another account. One that was logged out in the meantime has to log in again. */
export const switchAccount = async (userId: string) => {
  const account = accounts.store.getState().accounts.find(({ id }) => id === userId);

  if (!account || !(await accounts.switchTo(userId))) {
    addAccount();

    return;
  }

  navigate(getChannelPath(DIRECT_MESSAGES));
  reportSwitch(account.username);
};

const logOut = async (userId: string) => {
  if (userId === accounts.store.getState().currentId) {
    await client.auth.logout();
  } else {
    accounts.remove(userId);
  }
};

export const openAccountSwitcher = () => {
  const { accounts: list, currentId } = accounts.store.getState();

  void accountSwitcher.open({
    accounts: list,
    currentUserId: currentId ?? undefined,
    onSwitch: (userId) => void switchAccount(userId),
    onLogIn: addAccount,
    onLogOut: logOut,
  });
};
