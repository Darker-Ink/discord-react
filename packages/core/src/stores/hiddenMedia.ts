import type { StoreApi } from 'zustand/vanilla';
import { keepEqual } from '@core/lib';
import { getHiddenKinds, type HiddenKinds } from '@core/sensitiveMedia/hiddenKinds';
import type { AccountState } from './account';
import { createDerivedStore } from './createDerivedStore';
import type { CurrentUserState } from './currentUser';
import type { UserSettingsState } from './userSettings';

interface UsedStores {
  account: StoreApi<AccountState>;
  currentUser: StoreApi<CurrentUserState>;
  userSettings: StoreApi<UserSettingsState>;
}

/** What the user doesn't want to see of sensitive pictures and videos, by where they were sent. */
export const createHiddenMediaStore = ({ account, currentUser, userSettings }: UsedStores): StoreApi<HiddenKinds> => {
  return createDerivedStore<HiddenKinds>(
    [account, currentUser, userSettings],
    { friends: [], others: [], guilds: [] },
    (previous) => {
      const { settings } = userSettings.getState();

      const kinds = getHiddenKinds({ settings, user: currentUser.getState().user, account: account.getState() });

      return keepEqual(previous, kinds);
    },
  );
};
