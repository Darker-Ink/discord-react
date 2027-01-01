import type { Status, User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useStatusName, IdIcon, PencilIcon, RibbonIcon, Status as StatusDot, UserCircleIcon } from 'discord-mana';
import { openBadgeDirectory } from '@/features/badges';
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
  onClose: () => void;
}

/** Editing the profile doesn't exist yet. */
export const AccountPopoutActions = ({ user, status, onClose }: AccountPopoutActionsProps) => {
  const statusEnd = useStatusEnd();
  const getStatusName = useStatusName();
  const isDeveloper = useDeveloperMode();

  const openBadges = () => {
    onClose();
    openBadgeDirectory();
  };

  return (
    <div className={styles.cards}>
      <ul className={styles.card}>
        <AccountPopoutItem icon={<PencilIcon {...ICON} />} label={intl.string(t.EDIT_PROFILE)} />

        <AccountPopoutItem
          icon={<StatusDot status={status} size={12} />}
          label={getStatusName(status) ?? ''}
          subtext={statusEnd}
          renderMenu={(props) => <StatusMenu status={status} {...props} />}
        />

        <AccountPopoutItem icon={<RibbonIcon {...ICON} />} label={intl.string(t.BADGES)} onClick={openBadges} />
      </ul>

      <ul className={styles.card}>
        <AccountPopoutItem
          icon={<UserCircleIcon {...ICON} />}
          label={intl.string(t.SWITCH_ACCOUNTS_MENU_ITEM_TITLE)}
          renderMenu={(props) => <AccountsMenu {...props} />}
        />

        {isDeveloper && (
          <AccountPopoutItem
            icon={<IdIcon {...ICON} />}
            label={intl.string(t.COPY_ID_USER)}
            onClick={() => void navigator.clipboard.writeText(user.id)}
          />
        )}
      </ul>
    </div>
  );
};
