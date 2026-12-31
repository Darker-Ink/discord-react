import { Avatar, Button, Text, getDefaultAvatarURL } from 'discord-mana';
import type { SavedAccount } from '@/features/account/lib/savedAccounts';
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
  const { user, isLoggedOut } = account;
  const needsLogin = !isActive && isLoggedOut;

  return (
    <li className={styles.card}>
      <Avatar src={getDefaultAvatarURL(user, 40)} size="SIZE_40" aria-hidden />

      <div className={styles.name}>
        <Text variant="body-md/semibold" color="text-strong" lineClamp={1}>
          {user.username}
        </Text>

        {isActive && (
          <Text variant="body-sm/semibold" color="text-feedback-positive">
            Active account
          </Text>
        )}

        {needsLogin && (
          <Text variant="body-sm/semibold" color="text-feedback-critical">
            Please log in again.
          </Text>
        )}
      </div>

      {!isActive && (
        <Button variant="secondary" text={needsLogin ? 'Log in' : 'Switch'} onClick={needsLogin ? onLogIn : onSwitch} />
      )}

      <AccountMenuButton onLogOut={onLogOut} />
    </li>
  );
};
