import type { SavedAccount } from '@discord/core';
import { AccountCard } from './AccountCard';
import styles from './AccountList.module.css';

export interface AccountListProps {
  accounts: SavedAccount[];
  currentKey?: string;

  /** On the buttons that open an account. */
  actionText: string;

  onSwitch: (account: SavedAccount) => void;

  /** Discord doesn't accept the saved login anymore. */
  onLogIn: (account: SavedAccount) => void;

  onLogOut: (account: SavedAccount) => void;
}

export const AccountList = ({ accounts, currentKey, actionText, ...actions }: AccountListProps) => (
  <ul className={styles.list}>
    {accounts.map((account) => (
      <AccountCard
        key={account.key}
        account={account}
        isActive={account.key === currentKey}
        actionText={actionText}
        onSwitch={() => actions.onSwitch(account)}
        onLogIn={() => actions.onLogIn(account)}
        onLogOut={() => actions.onLogOut(account)}
      />
    ))}
  </ul>
);
