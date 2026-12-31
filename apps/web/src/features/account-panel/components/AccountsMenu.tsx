import type { User } from '@discord-react/core';
import { CircleCheckIcon, Menu, MenuGroup, MenuItem, openConfirmModal, Text } from 'discord-mana';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { client } from '@/shared/lib/client';
import styles from './AccountsMenu.module.css';

const confirmLogout = () => {
  openConfirmModal({
    title: 'Log Out',
    subtitle: 'Are you sure you want to log out?',
    confirmText: 'Log Out',
    onConfirm: client.auth.logout,
  });
};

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
    aria-label="Account Actions"
    onClose={onClose}
    onSelect={undefined}
  >
    <MenuGroup>
      <MenuItem id="account" void_label={() => <AccountLabel user={user} />} />
    </MenuGroup>

    <MenuGroup>
      <MenuItem id="manage-accounts" label="Manage Accounts" />
      <MenuItem id="log-out" label="Log Out" color="danger" action={confirmLogout} />
    </MenuGroup>
  </Menu>
);
