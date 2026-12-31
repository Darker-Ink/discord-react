import type { Credentials } from '@discord-react/core';
import { Button, InlineNotice, Stack, TextInput } from 'discord-mana';
import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'wouter';
import { useStore } from 'zustand';
import { usePasswordReset } from '@/features/auth/hooks/usePasswordReset';
import { useRequest } from '@/features/auth/hooks/useRequest';
import { countryStore } from '@/features/auth/lib/country';
import { getLoginFormErrors } from '@/features/auth/lib/formErrors';
import { loadLocationMetadata } from '@/features/auth/lib/locationMetadata';
import { showPasskeyNotice } from '@/features/auth/lib/passkeyNotice';
import { needsCountryCode, normalizeLogin } from '@/features/auth/lib/phoneNumber';
import { getTypedEmail } from '@/features/auth/lib/typedEmail';
import { REGISTER_PATH } from '@/shared/lib/routes';
import { AuthBox } from './AuthBox';
import { AuthHeader } from './AuthHeader';
import { AuthLink } from './AuthLink';
import styles from './CredentialsForm.module.css';
import { LoginNameField } from './LoginNameField';
import { QrLogin } from './QrLogin';
import { SessionNotices } from './SessionNotices';

interface CredentialsFormProps {
  onSubmit: (credentials: Credentials) => Promise<void>;
}

export const CredentialsForm = ({ onSubmit }: CredentialsFormProps) => {
  const [name, setName] = useState(getTypedEmail);
  const [password, setPassword] = useState('');
  const nameRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const [, navigate] = useLocation();
  const { callingCode } = useStore(countryStore);
  const submission = useRequest(onSubmit);
  const passwordReset = usePasswordReset();

  const hasCountryCode = needsCountryCode(name);
  const login = normalizeLogin(hasCountryCode ? `+${callingCode}${name}` : name);

  const error = submission.error ?? passwordReset.error;
  const errors = getLoginFormErrors(error);

  useEffect(loadLocationMetadata, []);

  useEffect(() => {
    const { login: loginError, password: passwordError } = getLoginFormErrors(error);

    if (passwordError) {
      passwordRef.current?.focus();
    } else if (loginError) {
      nameRef.current?.focus();
    }
  }, [error]);

  return (
    <AuthBox isWide>
      <div className={styles.columns}>
        <form
          className={styles.form}
          onSubmit={(event) => {
            event.preventDefault();
            passwordReset.clearError();
            void submission.run({ login, password });
          }}
        >
          <AuthHeader title="Welcome back!" description="We're so excited to see you again!" />
          <SessionNotices />
          {errors.form && <InlineNotice type="critical" role="alert" message={errors.form} />}

          <LoginNameField
            value={name}
            error={errors.login}
            hasCountryCode={hasCountryCode}
            inputRef={nameRef}
            onChange={setName}
          />

          <Stack gap={4}>
            <TextInput
              label="Password"
              name="password"
              type="password"
              value={password}
              error={errors.password}
              inputRef={passwordRef}
              autoComplete="current-password"
              revealable
              required
              onChange={setPassword}
            />

            <AuthLink
              text="Forgot your password?"
              disabled={passwordReset.isLoading}
              onClick={() => {
                submission.clearError();
                void passwordReset.run(login);
              }}
            />
          </Stack>

          <Stack gap={8}>
            <Button text="Log In" type="submit" fullWidth loading={submission.isLoading} />

            <div className={styles.passkey}>
              <AuthLink text="Or sign in with a passkey" onClick={showPasskeyNotice} />
            </div>

            <AuthLink
              question="Need an account?"
              text="Register"
              onClick={() => navigate(REGISTER_PATH, { state: { email: name } })}
            />
          </Stack>
        </form>

        <QrLogin />
      </div>
    </AuthBox>
  );
};
