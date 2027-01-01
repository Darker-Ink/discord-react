import type { SavedAccount } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { CircleCheckIcon, Menu, MenuGroup, MenuItem, Text } from 'discord-mana';
import { useStore } from 'zustand';
import { accountModals, openAccountSwitcher, switchAccount } from '@/features/account';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { accounts } from '@/shared/lib/accounts';
import styles from './AccountsMenu.module.css';

interface AccountLabelProps {
  account: SavedAccount;
  isActive: boolean;
}

const AccountLabel = ({ account, isActive }: AccountLabelProps) => (
  <div className={styles.account}>
    <UserAvatar user={account} size="SIZE_24" />

    <Text variant="body-sm/normal" color="none" lineClamp={1} className={styles.name}>
      {account.username}
    </Text>

    {isActive && <CircleCheckIcon size="sm" color="var(--brand-500)" secondaryColor="var(--white)" />}
  </div>
);

export const AccountsMenu = ({ onClose }: { onClose: () => void }) => {
  const { accounts: list, currentId } = useStore(accounts.store);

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
            action={account.id === currentId ? undefined : () => void switchAccount(account.id)}
          />
        ))}
      </MenuGroup>

      <MenuGroup>
        <MenuItem
          id="manage-accounts"
          label={intl.string(t.SWITCH_ACCOUNTS_MANAGE_ACCOUNTS)}
          action={openAccountSwitcher}
        />

        <MenuItem
          id="log-out"
          label={intl.string(t.LOGOUT)}
          color="danger"
          action={() => void accountModals.logOut.open()}
        />
      </MenuGroup>
    </Menu>
  );
};
