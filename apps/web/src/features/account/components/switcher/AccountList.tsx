import type { SavedAccount } from '@discord/core';
import { AccountCard } from './AccountCard';
import styles from './AccountList.module.css';

export interface AccountListProps {
  accounts: SavedAccount[];
  currentUserId?: string;

  /** On the buttons that open an account. */
  actionText: string;

  onSwitch: (account: SavedAccount) => void;

  /** Discord doesn't accept the saved login anymore. */
  onLogIn: () => void;

  onLogOut: (account: SavedAccount) => void;
}

export const AccountList = ({ accounts, currentUserId, actionText, ...actions }: AccountListProps) => (
  <ul className={styles.list}>
    {accounts.map((account) => (
      <AccountCard
        key={account.id}
        account={account}
        isActive={account.id === currentUserId}
        actionText={actionText}
        onSwitch={() => actions.onSwitch(account)}
        onLogIn={actions.onLogIn}
        onLogOut={() => actions.onLogOut(account)}
      />
    ))}
  </ul>
);
