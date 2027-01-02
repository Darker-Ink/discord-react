import type { SavedAccount } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { CircleCheckIcon, CircleErrorIcon, Menu, MenuGroup, MenuItem, Text } from 'discord-mana';
import { useStore } from 'zustand';
import { AccountAvatar } from '@/features/account';
import { accounts } from '@/shared/lib/accounts';
import styles from './AccountsMenu.module.css';

interface AccountLabelProps {
  account: SavedAccount;
  isActive: boolean;
}

const needsLogin = (account: SavedAccount, isActive: boolean) => !isActive && !account.isLoggedIn;

const AccountLabel = ({ account, isActive }: AccountLabelProps) => (
  <div className={styles.account}>
    <AccountAvatar account={account} size="SIZE_24" />

    <div className={styles.name}>
      <Text variant="body-sm/normal" color="none" lineClamp={1}>
        {account.username}
      </Text>

      {account.server && (
        <Text variant="body-xs/normal" color="text-muted" lineClamp={1}>
          {account.server.name}
        </Text>
      )}
    </div>

    {isActive && <CircleCheckIcon size="sm" color="var(--brand-500)" secondaryColor="var(--white)" />}

    {needsLogin(account, isActive) && (
      <CircleErrorIcon size="xs" color="var(--red-400)" secondaryColor="var(--white)" />
    )}
  </div>
);

interface AccountsMenuProps {
  onManage: () => void;
  onSwitch: (key: string) => void;
  onClose: () => void;
}

export const AccountsMenu = ({ onManage, onSwitch, onClose }: AccountsMenuProps) => {
  const { accounts: list, currentKey } = useStore(accounts.store);

  const getAction = (account: SavedAccount) => {
    const isActive = account.key === currentKey;

    if (isActive) {
      return undefined;
    }

    return needsLogin(account, isActive) ? onManage : () => onSwitch(account.key);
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
            key={account.key}
            id={account.key}
            void_label={() => <AccountLabel account={account} isActive={account.key === currentKey} />}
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
