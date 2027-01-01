import type { Status, User } from '@discord-react/core';
import { useStatusName, IdIcon, PencilIcon, RibbonIcon, Status as StatusDot, UserCircleIcon } from 'discord-mana';
import { useStatusEnd } from '@/features/account-panel/hooks/useStatusEnd';
import { useDeveloperMode } from '@/shared/hooks/useDeveloperMode';
import styles from './AccountPopoutActions.module.css';
import { AccountPopoutItem } from './AccountPopoutItem';
import { AccountsMenu } from './AccountsMenu';
import { StatusMenu } from './StatusMenu';

const ICON = { size: 'xs', color: 'currentColor' } as const;

interface AccountPopoutActionsProps {
  user: User;
  status: Status;
}

/** Editing the profile, badges and other accounts don't exist yet. */
export const AccountPopoutActions = ({ user, status }: AccountPopoutActionsProps) => {
  const statusEnd = useStatusEnd();
  const getStatusName = useStatusName();
  const isDeveloper = useDeveloperMode();

  return (
    <div className={styles.cards}>
      <ul className={styles.card}>
        <AccountPopoutItem icon={<PencilIcon {...ICON} />} label="Edit Profile" />

        <AccountPopoutItem
          icon={<StatusDot status={status} size={12} />}
          label={getStatusName(status) ?? ''}
          subtext={statusEnd}
          renderMenu={(props) => <StatusMenu status={status} {...props} />}
        />

        <AccountPopoutItem icon={<RibbonIcon {...ICON} />} label="Badges" />
      </ul>

      <ul className={styles.card}>
        <AccountPopoutItem
          icon={<UserCircleIcon {...ICON} />}
          label="Switch Accounts"
          renderMenu={(props) => <AccountsMenu user={user} {...props} />}
        />

        {isDeveloper && (
          <AccountPopoutItem
            icon={<IdIcon {...ICON} />}
            label="Copy User ID"
            onClick={() => void navigator.clipboard.writeText(user.id)}
          />
        )}
      </ul>
    </div>
  );
};
