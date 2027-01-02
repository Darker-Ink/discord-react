import { intl, t } from '@discord/i18n';
import { Text, TextButton } from 'discord-mana';
import { AccountList, logInAgain, switchAccount, useSavedAccounts } from '@/features/account';
import { accounts } from '@/shared/lib/accounts';
import { AuthBox } from './AuthBox';
import { AuthHeader } from './AuthHeader';
import styles from './ChooseAccount.module.css';

/** Comes before the login while there are still accounts on this device. */
export const ChooseAccount = ({ onDismiss }: { onDismiss: () => void }) => {
  const { accounts: list } = useSavedAccounts();

  return (
    <AuthBox withoutPadding>
      <div className={styles.content}>
        <AuthHeader title={intl.string(t.SWITCH_ACCOUNTS_CHOOSE_ACCOUNT)} />

        <Text className={styles.help} variant="body-md/normal" color="text-default">
          {intl.string(t.SWITCH_ACCOUNTS_CHOOSE_ACCOUNT_HELPER)}
        </Text>

        <AccountList
          accounts={list}
          actionText={intl.string(t.SWITCH_ACCOUNTS_ACTION_LOG_IN)}
          onSwitch={({ key }) => void switchAccount(key)}
          onLogIn={(account) => logInAgain(account, onDismiss)}
          onLogOut={({ key }) => void accounts.logOut(key)}
        />

        <div className={styles.actions}>
          <TextButton
            variant="secondary"
            textVariant="body-sm/medium"
            text={intl.string(t.SWITCH_ACCOUNTS_ADD_AN_ACCOUNT_BUTTON)}
            onClick={onDismiss}
          />
        </div>
      </div>
    </AuthBox>
  );
};
