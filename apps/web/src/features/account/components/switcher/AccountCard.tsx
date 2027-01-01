import type { SavedAccount } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, Text } from 'discord-mana';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { AccountMenuButton } from './AccountMenuButton';
import styles from './AccountCard.module.css';

interface AccountCardProps {
  account: SavedAccount;
  isActive: boolean;

  /** On the button that opens the account. */
  actionText: string;

  onSwitch: () => void;
  onLogIn: () => void;
  onLogOut: () => void;
}

export const AccountCard = ({ account, isActive, actionText, onSwitch, onLogIn, onLogOut }: AccountCardProps) => {
  const needsLogin = !isActive && !account.isLoggedIn;

  return (
    <li className={styles.card}>
      <UserAvatar user={account} size="SIZE_40" />

      <div className={styles.name}>
        <Text variant="body-md/semibold" color="text-strong" lineClamp={1}>
          {account.username}
        </Text>

        {isActive && (
          <Text variant="body-sm/semibold" color="text-feedback-positive">
            {intl.string(t.SWITCH_ACCOUNTS_ACTIVE_ACCOUNT)}
          </Text>
        )}

        {needsLogin && (
          <Text variant="body-sm/semibold" color="text-feedback-critical">
            {intl.string(t.SWITCH_ACCOUNTS_INVALID_TOKEN)}
          </Text>
        )}
      </div>

      {!isActive && (
        <Button
          variant="secondary"
          text={needsLogin ? intl.string(t.SWITCH_ACCOUNTS_ACTION_LOG_IN) : actionText}
          onClick={needsLogin ? onLogIn : onSwitch}
        />
      )}

      <AccountMenuButton onLogOut={onLogOut} />
    </li>
  );
};
