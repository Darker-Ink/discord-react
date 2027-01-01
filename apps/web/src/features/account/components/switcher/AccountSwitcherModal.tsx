import { MAX_ACCOUNTS, type SavedAccount } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { useState } from 'react';
import { InlineNotice, Modal, type InlineNoticeProps, type ModalRenderProps } from 'discord-mana';
import { errorMessage } from '@/features/modals';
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

    setNotice({
      type: 'critical',
      message: intl.formatToPlainString(t.MULTI_ACCOUNT_MAX_ACCOUNTS_ERROR, { maxNumAccounts: MAX_ACCOUNTS }),
      role: 'alert',
    });
  };

  const logOut = async ({ id, username }: SavedAccount) => {
    try {
      await onLogOut(id);
    } catch (error) {
      setNotice({ type: 'critical', message: errorMessage(error), role: 'alert' });

      return;
    }

    if (id === currentUserId) {
      props.onClose();

      return;
    }

    setAccounts((current) => current.filter((account) => account.id !== id));

    setNotice({
      type: 'success',
      message: intl.formatToPlainString(t.MULTI_ACCOUNT_LOGGED_OUT, { username }),
      role: 'status',
    });
  };

  return (
    <Modal
      {...props}
      title={intl.string(t.SWITCH_ACCOUNTS_MANAGE_ACCOUNTS)}
      subtitle={intl.string(t.SWITCH_ACCOUNTS_MODAL_SUBHEADER)}
      actions={[
        { text: intl.string(t.SWITCH_ACCOUNTS_ADD_AN_ACCOUNT_BUTTON), variant: 'secondary', onClick: addAccount },
      ]}
    >
      {notice && (
        <div className={styles.notice}>
          <InlineNotice {...notice} />
        </div>
      )}

      <ul className={styles.list}>
        {accounts.map((account) => (
          <AccountCard
            key={account.id}
            account={account}
            isActive={account.id === currentUserId}
            onSwitch={() => {
              props.onClose();
              onSwitch(account.id);
            }}
            onLogIn={logIn}
            onLogOut={() => void logOut(account)}
          />
        ))}
      </ul>
    </Modal>
  );
};
