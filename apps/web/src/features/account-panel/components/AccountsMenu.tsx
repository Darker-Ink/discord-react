import type { SavedAccount } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { CircleCheckIcon, CircleErrorIcon, Menu, MenuGroup, MenuItem, Text } from 'discord-mana';
import { useStore } from 'zustand';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { accounts } from '@/shared/lib/accounts';
import styles from './AccountsMenu.module.css';

interface AccountLabelProps {
  account: SavedAccount;
  isActive: boolean;
}

const needsLogin = (account: SavedAccount, isActive: boolean) => !isActive && !account.isLoggedIn;

const AccountLabel = ({ account, isActive }: AccountLabelProps) => (
  <div className={styles.account}>
    <UserAvatar user={account} size="SIZE_24" />

    <Text variant="body-sm/normal" color="none" lineClamp={1} className={styles.name}>
      {account.username}
    </Text>

    {isActive && <CircleCheckIcon size="sm" color="var(--brand-500)" secondaryColor="var(--white)" />}

    {needsLogin(account, isActive) && (
      <CircleErrorIcon size="xs" color="var(--red-400)" secondaryColor="var(--white)" />
    )}
  </div>
);

interface AccountsMenuProps {
  onManage: () => void;
  onSwitch: (accountId: string) => void;
  onClose: () => void;
}

export const AccountsMenu = ({ onManage, onSwitch, onClose }: AccountsMenuProps) => {
  const { accounts: list, currentId } = useStore(accounts.store);

  const getAction = (account: SavedAccount) => {
    const isActive = account.id === currentId;

    if (isActive) {
      return undefined;
    }

    return needsLogin(account, isActive) ? onManage : () => onSwitch(account.id);
  };

  return (
    <Menu
      navId="accounts-menu"
      variant="fixed"
      hideScroller
      aria-label={intl.string(t.MULTI_ACCOUNT_MENU_LABEL)}
      onClose={onClose}
      onSelect={undefined}
    >
      <MenuGroup>
        {list.map((account) => (
          <MenuItem
            key={account.id}
            id={account.id}
            void_label={() => <AccountLabel account={account} isActive={account.id === currentId} />}
            action={getAction(account)}
          />
        ))}
      </MenuGroup>

      <MenuGroup>
        <MenuItem id="manage-accounts" label={intl.string(t.SWITCH_ACCOUNTS_MANAGE_ACCOUNTS)} action={onManage} />
      </MenuGroup>
    </Menu>
  );
};
