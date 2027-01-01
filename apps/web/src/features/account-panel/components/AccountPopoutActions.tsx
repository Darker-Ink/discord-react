import type { Status, User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { BellSlashIcon, IdIcon, PencilIcon, RibbonIcon, Status as StatusDot, UserCircleIcon } from 'discord-mana';
import { accountModals, switchAccount } from '@/features/account';
import { openBadgeDirectory } from '@/features/badges';
import { editProfile } from '@/features/user-profile';
import { useStatusEnd } from '@/features/account-panel/hooks/useStatusEnd';
import { useDeveloperMode } from '@/shared/hooks/useDeveloperMode';
import styles from './AccountPopoutActions.module.css';
import { AccountPopoutItem } from './AccountPopoutItem';
import { AccountsMenu } from './AccountsMenu';
import { StatusLabel } from './StatusLabel';
import { StatusMenu } from './StatusMenu';

const ICON = { size: 'xs', color: 'currentColor' } as const;

interface AccountPopoutActionsProps {
  user: User;
  status: Status;
  onClose: () => void;
}

export const AccountPopoutActions = ({ user, status, onClose }: AccountPopoutActionsProps) => {
  const statusEnd = useStatusEnd();
  const isDeveloper = useDeveloperMode();

  /** Most of them open something in place of the popout. */
  const closeAnd = (action: () => void) => () => {
    onClose();
    action();
  };

  const manageAccounts = closeAnd(() => void accountModals.manageAccounts.open({}));

  return (
    <div className={styles.cards}>
      <ul className={styles.card}>
        <AccountPopoutItem
          icon={<PencilIcon {...ICON} />}
          label={intl.string(t.EDIT_PROFILE)}
          onClick={closeAnd(editProfile)}
        />

        <AccountPopoutItem
          icon={<StatusDot status={status} size={12} />}
          label={<StatusLabel status={status} />}
          trailing={status === 'dnd' && <BellSlashIcon size="xxs" />}
          subtext={statusEnd}
          renderMenu={(props) => <StatusMenu status={status} {...props} />}
        />

        <AccountPopoutItem
          icon={<RibbonIcon {...ICON} />}
          label={intl.string(t.BADGES)}
          onClick={closeAnd(openBadgeDirectory)}
        />
      </ul>

      <ul className={styles.card}>
        <AccountPopoutItem
          icon={<UserCircleIcon {...ICON} />}
          label={intl.string(t.SWITCH_ACCOUNTS_MENU_ITEM_TITLE)}
          onClick={manageAccounts}
          renderMenu={(props) => (
            <AccountsMenu
              {...props}
              onManage={manageAccounts}
              onSwitch={(accountId) => closeAnd(() => void switchAccount(accountId))()}
            />
          )}
        />

        {isDeveloper && (
          <AccountPopoutItem
            icon={<IdIcon {...ICON} />}
            label={intl.string(t.COPY_ID_USER)}
            onClick={closeAnd(() => void navigator.clipboard.writeText(user.id))}
          />
        )}
      </ul>
    </div>
  );
};
