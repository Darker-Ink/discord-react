import type { User } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { CircleCheckIcon, Menu, MenuGroup, MenuItem, Text } from 'discord-mana';
import { accountModals } from '@/features/account';
import { UserAvatar } from '@/shared/components/UserAvatar';
import styles from './AccountsMenu.module.css';

const AccountLabel = ({ user }: { user: User }) => (
  <div className={styles.account}>
    <UserAvatar user={user} size="SIZE_24" />

    <Text variant="body-sm/normal" color="none" lineClamp={1} className={styles.name}>
      {user.username}
    </Text>

    <CircleCheckIcon size="sm" color="var(--brand-500)" secondaryColor="var(--white)" />
  </div>
);

interface AccountsMenuProps {
  user: User;
  onClose: () => void;
}

/** There's only one account so far. Logging out is here because the settings don't have it yet. */
export const AccountsMenu = ({ user, onClose }: AccountsMenuProps) => (
  <Menu
    navId="accounts-menu"
    variant="fixed"
    hideScroller
    aria-label={intl.string(t.MULTI_ACCOUNT_MENU_LABEL)}
    onClose={onClose}
    onSelect={undefined}
  >
    <MenuGroup>
      <MenuItem id="account" void_label={() => <AccountLabel user={user} />} />
    </MenuGroup>

    <MenuGroup>
      <MenuItem id="manage-accounts" label={intl.string(t.SWITCH_ACCOUNTS_MANAGE_ACCOUNTS)} />

      <MenuItem
        id="log-out"
        label={intl.string(t.LOGOUT)}
        color="danger"
        action={() => void accountModals.logOut.open()}
      />
    </MenuGroup>
  </Menu>
);
