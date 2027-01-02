import type { SavedAccount } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, Text } from 'discord-mana';
import { AccountAvatar } from './AccountAvatar';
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
      <AccountAvatar account={account} size="SIZE_40" />

      <div className={styles.name}>
        <div className={styles.title}>
          <Text variant="body-md/semibold" color="text-strong" lineClamp={1}>
            {account.username}
          </Text>

          {account.server && (
            <Text className={styles.server} variant="body-sm/normal" color="text-muted" lineClamp={1}>
              {account.server.name}
            </Text>
          )}
        </div>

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
