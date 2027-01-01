import type { Status } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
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
      aria-label={intl.string(t.STATUS_MENU_LABEL)}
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
            subtext={(status === currentStatus && end) || (description && intl.string(description))}
            leadingAccessory={{ type: 'status', status }}
            dontCloseOnAction
            action={() => client.settings.setStatus(status)}
          >
            {STATUS_DURATIONS.map(({ label, duration }) => (
              <MenuItem
                key={duration ?? 'forever'}
                id={`${status}-${duration ?? 'forever'}`}
                label={intl.string(label)}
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
