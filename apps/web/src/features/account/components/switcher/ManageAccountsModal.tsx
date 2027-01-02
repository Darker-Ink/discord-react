import type { ModalRenderProps } from 'discord-mana';
import { useSavedAccounts } from '@/features/account/hooks/useSavedAccounts';
import { logInAgain, switchAccount } from '@/features/account/lib/accounts';
import { accounts } from '@/shared/lib/accounts';
import { AccountSwitcherModal } from './AccountSwitcherModal';

/** The switcher with the accounts of this device. */
export const ManageAccountsModal = (props: ModalRenderProps) => {
  const { accounts: list, currentKey } = useSavedAccounts();

  return (
    <AccountSwitcherModal
      {...props}
      accounts={list}
      currentKey={currentKey ?? undefined}
      onSwitch={(key) => void switchAccount(key)}
      onLogIn={logInAgain}
      onLogOut={accounts.logOut}
    />
  );
};
