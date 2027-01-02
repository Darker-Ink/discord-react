import { intl, t } from '@discord/i18n';
import { Button, Stack } from 'discord-mana';
import { useLocation } from 'wouter';
import type { Login } from '@/features/auth/hooks/useLogin';
import { usePasskeyLogin } from '@/features/auth/hooks/usePasskeyLogin';
import { ServerLine } from '@/features/servers';
import { currentServer } from '@/shared/lib/server/currentServer';
import { REGISTER_PATH } from '@/shared/lib/routes';
import { AuthBox } from './AuthBox';
import { AuthHeader } from './AuthHeader';
import { AuthLink } from './AuthLink';
import { CredentialsFields } from './CredentialsFields';
import styles from './CredentialsForm.module.css';
import { PasskeyLink } from './PasskeyLink';
import { QrLogin } from './QrLogin';

const wasPasswordReset = () => (history.state as { passwordReset?: boolean } | null)?.passwordReset === true;

interface CredentialsFormProps {
  login: Login;

  /** To the accounts on this device. */
  onBack?: () => void;
}

export const CredentialsForm = ({ login, onBack }: CredentialsFormProps) => {
  const [, navigate] = useLocation();
  const passkey = usePasskeyLogin();

  // Codes and passkeys only work with Discord itself.
  const isDiscord = currentServer === null;

  return (
    <AuthBox isWide={isDiscord}>
      <div className={styles.columns}>
        <form
          className={styles.form}
          onSubmit={(event) => {
            event.preventDefault();
            login.logIn();
          }}
        >
          <AuthHeader
            title={intl.string(t.LOGIN_TITLE)}
            description={intl.string(wasPasswordReset() ? t.AUTH_LOGIN_BODY_PASSWORD_RESET : t.AUTH_LOGIN_BODY)}
          />

          <ServerLine />
          <CredentialsFields login={login} />

          <Stack gap={8}>
            <Button text={intl.string(t._LOGIN)} type="submit" fullWidth loading={login.isLoggingIn} />

            {isDiscord && (
              <div className={styles.passkey}>
                <PasskeyLink passkey={passkey} />
              </div>
            )}

            <AuthLink
              question={intl.string(t.NEED_ACCOUNT)}
              text={intl.string(t.REGISTER)}
              onClick={() => navigate(REGISTER_PATH, { state: { email: login.name } })}
            />

            {onBack && <AuthLink text={intl.string(t.SERVER_BACK_TO_ACCOUNTS)} onClick={onBack} />}
          </Stack>
        </form>

        {isDiscord && <QrLogin passkey={passkey} />}
      </div>
    </AuthBox>
  );
};
