import type { SavedAccount } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { Avatar, Button, Text, getDefaultAvatarURL } from 'discord-mana';
import { AccountMenuButton } from './AccountMenuButton';
import styles from './AccountCard.module.css';

interface AccountCardProps {
  account: SavedAccount;
  isActive: boolean;
  onSwitch: () => void;
  onLogIn: () => void;
  onLogOut: () => void;
}

export const AccountCard = ({ account, isActive, onSwitch, onLogIn, onLogOut }: AccountCardProps) => {
  const needsLogin = !isActive && !account.isLoggedIn;

  return (
    <li className={styles.card}>
      <Avatar src={getDefaultAvatarURL(account, 40)} size="SIZE_40" aria-hidden />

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
          text={intl.string(needsLogin ? t.SWITCH_ACCOUNTS_ACTION_LOG_IN : t.SWITCH_ACCOUNTS_ACTION_SWITCH)}
          onClick={needsLogin ? onLogIn : onSwitch}
        />
      )}

      <AccountMenuButton onLogOut={onLogOut} />
    </li>
  );
};
