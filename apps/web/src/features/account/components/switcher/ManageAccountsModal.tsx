import type { ModalRenderProps } from 'discord-mana';
import { useSavedAccounts } from '@/features/account/hooks/useSavedAccounts';
import { addAccount, switchAccount } from '@/features/account/lib/accounts';
import { accounts } from '@/shared/lib/accounts';
import { AccountSwitcherModal } from './AccountSwitcherModal';

/** The switcher with the accounts of this device. */
export const ManageAccountsModal = (props: ModalRenderProps) => {
  const { accounts: list, currentId } = useSavedAccounts();

  return (
    <AccountSwitcherModal
      {...props}
      accounts={list}
      currentUserId={currentId ?? undefined}
      onSwitch={(userId) => void switchAccount(userId)}
      onLogIn={addAccount}
      onLogOut={accounts.logOut}
    />
  );
};
