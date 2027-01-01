import { useState } from 'react';
import { InlineNotice, Modal, type InlineNoticeProps, type ModalRenderProps } from 'discord-mana';
import { errorMessage } from '@/features/modals';
import { MAX_ACCOUNTS, type SavedAccount } from '@/features/account/lib/savedAccounts';
import { AccountCard } from './AccountCard';
import styles from './AccountSwitcherModal.module.css';

export interface AccountSwitcherModalProps extends ModalRenderProps {
  accounts: SavedAccount[];
  currentUserId?: string;
  onSwitch: (userId: string) => void;

  /** Opens the login, to add an account or to log in to one again. */
  onLogIn: () => void;

  /** Logs the account out and forgets it. */
  onLogOut: (userId: string) => Promise<unknown>;
}

export const AccountSwitcherModal = ({
  accounts: initialAccounts,
  currentUserId,
  onSwitch,
  onLogIn,
  onLogOut,
  ...props
}: AccountSwitcherModalProps) => {
  const [accounts, setAccounts] = useState(initialAccounts);
  const [notice, setNotice] = useState<Pick<InlineNoticeProps, 'type' | 'message' | 'role'>>();

  const logIn = () => {
    props.onClose();
    onLogIn();
  };

  const addAccount = () => {
    if (accounts.length < MAX_ACCOUNTS) {
      logIn();

      return;
    }

    setNotice({ type: 'critical', message: `Sorry, you can only add ${MAX_ACCOUNTS} accounts.`, role: 'alert' });
  };

  const logOut = async ({ user }: SavedAccount) => {
    try {
      await onLogOut(user.id);
    } catch (error) {
      setNotice({ type: 'critical', message: errorMessage(error), role: 'alert' });

      return;
    }

    if (user.id === currentUserId) {
      props.onClose();

      return;
    }

    setAccounts((current) => current.filter((account) => account.user.id !== user.id));
    setNotice({ type: 'success', message: `${user.username} logged out`, role: 'status' });
  };

  return (
    <Modal
      {...props}
      title="Manage Accounts"
      subtitle="Switch accounts, sign in, sign out, go wild."
      actions={[{ text: 'Add an account', variant: 'secondary', onClick: addAccount }]}
    >
      {notice && (
        <div className={styles.notice}>
          <InlineNotice {...notice} />
        </div>
      )}

      <ul className={styles.list}>
        {accounts.map((account) => (
          <AccountCard
            key={account.user.id}
            account={account}
            isActive={account.user.id === currentUserId}
            onSwitch={() => {
              props.onClose();
              onSwitch(account.user.id);
            }}
            onLogIn={logIn}
            onLogOut={() => void logOut(account)}
          />
        ))}
      </ul>
    </Modal>
  );
};
