import type { Credentials } from '@discord-react/core';
import { Anchor, Button, InlineNotice, Stack, Text, TextButton, TextInput } from 'discord-mana';
import { useEffect, useRef, useState } from 'react';
import { usePasswordReset } from '@/features/auth/hooks/usePasswordReset';
import { useRequest } from '@/features/auth/hooks/useRequest';
import { getLoginFormErrors } from '@/features/auth/lib/formErrors';
import { hasCountryCode, isPhoneNumber, normalizeLogin } from '@/features/auth/lib/phoneNumber';
import { AuthBox } from './AuthBox';
import styles from './CredentialsForm.module.css';
import { SessionNotices } from './SessionNotices';

const REGISTER_URL = 'https://discord.com/register';

interface CredentialsFormProps {
  onSubmit: (credentials: Credentials) => Promise<void>;
}

export const CredentialsForm = ({ onSubmit }: CredentialsFormProps) => {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const loginRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const submission = useRequest(onSubmit);
  const passwordReset = usePasswordReset();

  const error = submission.error ?? passwordReset.error;
  const errors = getLoginFormErrors(error);
  const needsCountryCode = isPhoneNumber(login) && !hasCountryCode(login);

  useEffect(() => {
    const { login: loginError, password: passwordError } = getLoginFormErrors(error);

    if (passwordError) {
      passwordRef.current?.focus();
    } else if (loginError) {
      loginRef.current?.focus();
    }
  }, [error]);

  return (
    <AuthBox title="Welcome back!" description="We're so excited to see you again!">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          passwordReset.clearError();
          void submission.run({ login: normalizeLogin(login), password });
        }}
      >
        <Stack gap={20}>
          <SessionNotices />
          {errors.form && <InlineNotice type="critical" role="alert" message={errors.form} />}

          <TextInput
            label="Email or Phone Number"
            name="email"
            value={login}
            error={errors.login}
            helperText={needsCountryCode ? 'Start with the country code, like +1.' : undefined}
            inputRef={loginRef}
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            autoFocus
            required
            onChange={setLogin}
          />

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

          <div className={styles.forgot}>
            <TextButton
              text="Forgot your password?"
              textVariant="body-sm/normal"
              disabled={passwordReset.isLoading}
              onClick={() => {
                submission.clearError();
                void passwordReset.run(login);
              }}
            />
          </div>

          <div className={styles.actions}>
            <Button text="Log In" type="submit" fullWidth loading={submission.isLoading} />

            <Text variant="body-sm/normal" color="text-muted" className={styles.register}>
              <span>Need an account?</span>

              <Anchor href={REGISTER_URL} className={styles.registerLink}>
                Register
              </Anchor>
            </Text>
          </div>
        </Stack>
      </form>
    </AuthBox>
  );
};
