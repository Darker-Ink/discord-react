import { intl, t } from '@discord-react/intl';
import { Button, Stack } from 'discord-mana';
import { useLocation } from 'wouter';
import type { Login } from '@/features/auth/hooks/useLogin';
import { usePasskeyLogin } from '@/features/auth/hooks/usePasskeyLogin';
import { REGISTER_PATH } from '@/shared/lib/routes';
import { AuthBox } from './AuthBox';
import { AuthHeader } from './AuthHeader';
import { AuthLink } from './AuthLink';
import { CredentialsFields } from './CredentialsFields';
import styles from './CredentialsForm.module.css';
import { PasskeyLink } from './PasskeyLink';
import { QrLogin } from './QrLogin';

const wasPasswordReset = () => (history.state as { passwordReset?: boolean } | null)?.passwordReset === true;

export const CredentialsForm = ({ login }: { login: Login }) => {
  const [, navigate] = useLocation();
  const passkey = usePasskeyLogin();

  return (
    <AuthBox isWide>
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

          <CredentialsFields login={login} />

          <Stack gap={8}>
            <Button text={intl.string(t._LOGIN)} type="submit" fullWidth loading={login.isLoggingIn} />

            <div className={styles.passkey}>
              <PasskeyLink passkey={passkey} />
            </div>

            <AuthLink
              question={intl.string(t.NEED_ACCOUNT)}
              text={intl.string(t.REGISTER)}
              onClick={() => navigate(REGISTER_PATH, { state: { email: login.name } })}
            />
          </Stack>
        </form>

        <QrLogin passkey={passkey} />
      </div>
    </AuthBox>
  );
};
