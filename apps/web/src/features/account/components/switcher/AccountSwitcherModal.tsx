import { MAX_ACCOUNTS, type SavedAccount } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import { InlineNotice, Modal, type InlineNoticeProps, type ModalRenderProps } from 'discord-mana';
import { errorMessage } from '@/features/modals';
import { AccountList } from './AccountList';
import styles from './AccountSwitcherModal.module.css';

export interface AccountSwitcherModalProps extends ModalRenderProps {
  accounts: SavedAccount[];
  currentKey?: string;
  onSwitch: (key: string) => void;

  /** Opens the login, to add an account or to log in to one again. */
  onLogIn: (account?: SavedAccount) => void;

  /** Logs the account out and forgets it. */
  onLogOut: (key: string) => Promise<unknown>;
}

export const AccountSwitcherModal = ({
  accounts,
  currentKey,
  onSwitch,
  onLogIn,
  onLogOut,
  ...props
}: AccountSwitcherModalProps) => {
  const [notice, setNotice] = useState<Pick<InlineNoticeProps, 'type' | 'message' | 'role'>>();

  const logIn = (account?: SavedAccount) => {
    props.onClose();
    onLogIn(account);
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

  const logOut = async ({ key, username }: SavedAccount) => {
    try {
      await onLogOut(key);
    } catch (error) {
      setNotice({ type: 'critical', message: errorMessage(error), role: 'alert' });

      return;
    }

    if (key === currentKey) {
      props.onClose();

      return;
    }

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

      <AccountList
        accounts={accounts}
        currentKey={currentKey}
        actionText={intl.string(t.SWITCH_ACCOUNTS_ACTION_SWITCH)}
        onSwitch={({ key }) => {
          props.onClose();
          onSwitch(key);
        }}
        onLogIn={logIn}
        onLogOut={(account) => void logOut(account)}
      />
    </Modal>
  );
};
