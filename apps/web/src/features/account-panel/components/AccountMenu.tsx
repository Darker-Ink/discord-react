import type { Status } from '@discord-react/core';
import {
  humanizeStatus,
  Menu,
  MenuGroup,
  MenuItem,
  MenuRadioItem,
  openConfirmModal,
  Status as StatusDot,
} from 'discord-mana';
import { client } from '@/shared/lib/client';
import { renderCopyItem } from '@/shared/lib/renderCopyItem';
import styles from './AccountMenu.module.css';

const STATUSES = [
  { status: 'online' },
  { status: 'idle' },
  { status: 'dnd', description: 'You will not receive desktop notifications.' },
  { status: 'invisible', description: 'You will appear offline.' },
] as const;

const confirmLogout = () => {
  openConfirmModal({
    title: 'Log Out',
    subtitle: 'Are you sure you want to log out?',
    confirmText: 'Log Out',
    onConfirm: client.auth.logout,
  });
};

interface AccountMenuProps {
  userId: string;
  status: Status;
  onClose: () => void;
}

export const AccountMenu = ({ userId, status: currentStatus, onClose }: AccountMenuProps) => (
  <Menu navId="account-menu" aria-label="Your account" onClose={onClose} onSelect={onClose}>
    <MenuGroup>
      {STATUSES.map(({ status, ...option }) => (
        <MenuRadioItem
          key={status}
          id={status}
          group="status"
          label={humanizeStatus(status)}
          subtext={'description' in option ? option.description : undefined}
          leftIcon={<StatusDot className={styles.dot} status={status} size={10} />}
          checked={status === currentStatus}
          action={() => {
            void client.settings.setStatus(status);
            onClose();
          }}
        />
      ))}
    </MenuGroup>

    <MenuGroup>{renderCopyItem('Copy User ID', userId)}</MenuGroup>

    <MenuGroup>
      <MenuItem id="log-out" label="Log Out" color="danger" action={confirmLogout} />
    </MenuGroup>
  </Menu>
);
