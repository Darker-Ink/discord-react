import { Button, InlineNotice, Stack, TextInput } from 'discord-mana';
import { useEffect, useRef } from 'react';
import { useLocation } from 'wouter';
import type { Login } from '@/features/auth/hooks/useLogin';
import { getGeneralError } from '@/features/auth/lib/getGeneralError';
import { loadLocationMetadata } from '@/features/auth/lib/locationMetadata';
import { needsCountryCode } from '@/features/auth/lib/loginName';
import { showPasskeyNotice } from '@/features/auth/lib/passkeyNotice';
import { REGISTER_PATH } from '@/shared/lib/routes';
import { AuthBox } from './AuthBox';
import { AuthHeader } from './AuthHeader';
import { AuthLink } from './AuthLink';
import styles from './CredentialsForm.module.css';
import { LoginNameField } from './LoginNameField';
import { QrLogin } from './QrLogin';
import { SessionNotices } from './SessionNotices';

const wasPasswordReset = () => (history.state as { passwordReset?: boolean } | null)?.passwordReset === true;

export const CredentialsForm = ({ login }: { login: Login }) => {
  const nameRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const [, navigate] = useLocation();

  const { fieldErrors } = login;
  const nameError = fieldErrors.login ?? fieldErrors.email;
  const generalError = getGeneralError(login, ['login', 'email', 'password']);

  useEffect(loadLocationMetadata, []);

  // Has to happen again for the same error.
  useEffect(() => {
    if (login.isLoggingIn) {
      return;
    }

    if (fieldErrors.password) {
      passwordRef.current?.focus();
    } else if (nameError) {
      nameRef.current?.focus();
    }
  }, [login.isLoggingIn, fieldErrors.password, nameError]);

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
            title="Welcome back!"
            description={
              wasPasswordReset()
                ? 'Your password has been reset. Log in with your new password.'
                : "We're so excited to see you again!"
            }
          />

          <SessionNotices />
          {generalError && <InlineNotice type="critical" role="alert" message={generalError} />}

          <LoginNameField
            value={login.name}
            error={nameError}
            hasCountryCode={needsCountryCode(login.name)}
            inputRef={nameRef}
            onChange={login.setName}
          />

          <Stack gap={4}>
            <TextInput
              label="Password"
              name="password"
              type="password"
              value={login.password}
              error={fieldErrors.password}
              inputRef={passwordRef}
              autoComplete="current-password"
              revealable
              required
              onChange={login.setPassword}
            />

            <AuthLink
              text="Forgot your password?"
              onClick={() => {
                nameRef.current?.focus();
                login.requestPasswordReset();
              }}
            />
          </Stack>

          <Stack gap={8}>
            <Button text="Log In" type="submit" fullWidth loading={login.isLoggingIn} />

            <div className={styles.passkey}>
              <AuthLink text="Or sign in with a passkey" onClick={showPasskeyNotice} />
            </div>

            <AuthLink
              question="Need an account?"
              text="Register"
              onClick={() => navigate(REGISTER_PATH, { state: { email: login.name } })}
            />
          </Stack>
        </form>

        <QrLogin />
      </div>
    </AuthBox>
  );
};
