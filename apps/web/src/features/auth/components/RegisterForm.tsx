import { Button, Text, TextInput, Tooltip } from 'discord-mana';
import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'wouter';
import { useRegistration } from '@/features/auth/hooks/useRegistration';
import { LOGIN_PATH } from '@/shared/lib/routes';
import { AuthBox } from './AuthBox';
import { AuthHeader } from './AuthHeader';
import { AuthLink } from './AuthLink';
import { ConsentFields } from './ConsentFields';
import { DateOfBirthField } from './DateOfBirthField';
import { FieldHint } from './FieldHint';
import styles from './RegisterForm.module.css';
import { UsernameField } from './UsernameField';

interface RegisterFormProps {
  onTooYoung: () => void;
}

export const RegisterForm = ({ onTooYoung }: RegisterFormProps) => {
  const [, navigate] = useLocation();
  const [isNaming, setIsNaming] = useState(false);
  const registration = useRegistration(onTooYoung);
  const { location, values, errors, hasConsent, wantsEmails, rejection, setValue } = registration;

  const formRef = useRef<HTMLFormElement>(null);

  // The first field to fix.
  useEffect(() => {
    if (rejection) {
      formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    }
  }, [rejection]);

  const isWaitingForConsent = location?.consent_required === true && !hasConsent;

  return (
    <AuthBox>
      <form
        className={styles.form}
        ref={formRef}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          registration.submit();
        }}
      >
        <AuthHeader title="Create an account" />

        <TextInput
          label="Email"
          name="email"
          type="email"
          value={values.email}
          error={errors.email}
          autoComplete="username"
          autoFocus
          required
          onChange={(email) => setValue('email', email)}
        />

        <div>
          <TextInput
            label="Display Name"
            name="global_name"
            value={values.displayName}
            error={errors.displayName}
            maxLength={32}
            autoComplete="off"
            onChange={(displayName) => setValue('displayName', displayName)}
            onFocus={() => setIsNaming(true)}
            onBlur={() => setIsNaming(false)}
          />

          <FieldHint isShown={isNaming}>
            This is how others see you. You can use special characters and emoji.
          </FieldHint>
        </div>

        <UsernameField
          value={values.username}
          displayName={values.displayName}
          error={errors.username}
          onChange={(username) => setValue('username', username)}
        />

        <TextInput
          label="Password"
          name="password"
          type="password"
          value={values.password}
          error={errors.password}
          autoComplete="new-password"
          revealable
          required
          onChange={(password) => setValue('password', password)}
        />

        <DateOfBirthField
          value={values.dateOfBirth}
          error={errors.dateOfBirth}
          onChange={(dateOfBirth) => setValue('dateOfBirth', dateOfBirth)}
        />

        <ConsentFields
          location={location}
          hasConsent={hasConsent}
          wantsEmails={wantsEmails}
          onConsentChange={registration.setHasConsent}
          onEmailsChange={registration.setWantsEmails}
        />

        <Tooltip
          text={isWaitingForConsent ? 'You need to agree to our terms of service to continue' : null}
          asContainer
          tag="div"
        >
          <Button
            text="Create Account"
            type="submit"
            fullWidth
            loading={registration.isLoading}
            disabled={location === null || !hasConsent}
          />
        </Tooltip>

        {errors.form && (
          <Text variant="body-xs/normal" color="text-feedback-critical" role="alert">
            {errors.form}
          </Text>
        )}

        <AuthLink
          text="Already have an account? Log in"
          onClick={() => navigate(LOGIN_PATH, { state: { email: values.email } })}
        />
      </form>
    </AuthBox>
  );
};
