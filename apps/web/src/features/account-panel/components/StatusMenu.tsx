import type { Status } from '@discord-react/core';
import { useStatusName, Menu, MenuGroup, MenuItem } from 'discord-mana';
import { useStatusEnd } from '@/features/account-panel/hooks/useStatusEnd';
import { STATUS_DURATIONS, TIMED_STATUSES } from '@/features/account-panel/lib/statusOptions';
import { client } from '@/shared/lib/client';
import styles from './StatusMenu.module.css';

interface StatusMenuProps {
  status: Status;
  onClose: () => void;
}

export const StatusMenu = ({ status: currentStatus, onClose }: StatusMenuProps) => {
  const end = useStatusEnd();
  const getStatusName = useStatusName();

  return (
    <Menu
      navId="status-menu"
      variant="fixed"
      hideScroller
      aria-label="Status Actions"
      className={styles.menu}
      onClose={onClose}
      onSelect={undefined}
    >
      <MenuGroup>
        <MenuItem
          id="online"
          label={getStatusName('online')}
          leadingAccessory={{ type: 'status', status: 'online' }}
          dontCloseOnAction
          action={() => client.settings.setStatus('online')}
        />
      </MenuGroup>

      <MenuGroup>
        {TIMED_STATUSES.map(({ status, description }) => (
          <MenuItem
            key={status}
            id={status}
            label={getStatusName(status)}
            subtext={(status === currentStatus && end) || description}
            leadingAccessory={{ type: 'status', status }}
            dontCloseOnAction
            action={() => client.settings.setStatus(status)}
          >
            {STATUS_DURATIONS.map(({ label, duration }) => (
              <MenuItem
                key={label}
                id={`${status}-${duration ?? 'forever'}`}
                label={label}
                dontCloseOnAction
                action={() => client.settings.setStatus(status, duration)}
              />
            ))}
          </MenuItem>
        ))}
      </MenuGroup>
    </Menu>
  );
};
