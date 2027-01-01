import { intl, t } from '@discord-react/intl';
import { Stack, TextInput } from 'discord-mana';
import { useEffect, useRef } from 'react';
import type { Login } from '@/features/auth/hooks/useLogin';
import { loadLocationMetadata } from '@/features/auth/lib/locationMetadata';
import { needsCountryCode } from '@/features/auth/lib/loginName';
import { AuthLink } from './AuthLink';
import { LoginNameField } from './LoginNameField';

/** The name and the password, and the link for who forgot it. */
export const CredentialsFields = ({ login }: { login: Login }) => {
  const nameRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const { fieldErrors } = login;
  const nameError = fieldErrors.login ?? fieldErrors.email;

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
    <>
      <LoginNameField
        value={login.name}
        error={nameError}
        hasCountryCode={needsCountryCode(login.name)}
        inputRef={nameRef}
        onChange={login.setName}
      />

      <Stack gap={4}>
        <TextInput
          label={intl.string(t.FORM_LABEL_PASSWORD)}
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
          text={intl.string(t.FORGOT_PASSWORD)}
          onClick={() => {
            nameRef.current?.focus();
            login.requestPasswordReset();
          }}
        />
      </Stack>
    </>
  );
};
