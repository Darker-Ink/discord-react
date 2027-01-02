import { MaxLength } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, Text, TextInput, Tooltip } from 'discord-mana';
import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'wouter';
import { useRegistration } from '@/features/auth/hooks/useRegistration';
import { ServerLine } from '@/features/servers';
import { LOGIN_PATH } from '@/shared/lib/routes';
import { AuthBox } from './AuthBox';
import { AuthHeader } from './AuthHeader';
import { AuthLink } from './AuthLink';
import { ConsentFields } from './ConsentFields';
import { DateOfBirthField } from './DateOfBirthField';
import { FieldHint } from './FieldHint';
import styles from './RegisterForm.module.css';
import { UsernameField } from './UsernameField';

/** Which one to fix first. */
const FOCUS_ORDER = ['email', 'username', 'global_name', 'password'];

interface RegisterFormProps {
  onTooYoung: () => void;
}

export const RegisterForm = ({ onTooYoung }: RegisterFormProps) => {
  const [, navigate] = useLocation();
  const [isNaming, setIsNaming] = useState(false);
  const registration = useRegistration(onTooYoung);
  const { location, values, fieldErrors, rejectedFields, hasConsent, wantsEmails, setValue } = registration;

  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const field = FOCUS_ORDER.find((name) => rejectedFields[name]);

    if (field) {
      formRef.current?.querySelector<HTMLElement>(`[name="${field}"]`)?.focus();
    }
  }, [rejectedFields]);

  const isWaitingForConsent = location?.consent_required === true && !hasConsent;

  return (
    <AuthBox>
      <form
        className={styles.form}
        ref={formRef}
        onSubmit={(event) => {
          event.preventDefault();
          registration.submit();
        }}
      >
        <AuthHeader title={intl.string(t.REGISTER_TITLE)} />
        <ServerLine />

        <TextInput
          label={intl.string(t.FORM_LABEL_EMAIL)}
          name="email"
          type="email"
          value={values.email}
          error={fieldErrors.email}
          autoComplete="username"
          autoFocus
          required
          onChange={(email) => setValue('email', email)}
        />

        <div>
          <TextInput
            label={intl.string(t.DISPLAY_NAME)}
            name="global_name"
            value={values.global_name}
            error={fieldErrors.global_name}
            maxLength={MaxLength.Nickname}
            autoComplete="off"
            onChange={(globalName) => setValue('global_name', globalName)}
            onFocus={() => setIsNaming(true)}
            onBlur={() => setIsNaming(false)}
          />

          <FieldHint isShown={isNaming}>{intl.string(t.UU_REGISTER_DISPLAY_NAME_HINT_2)}</FieldHint>
        </div>

        <UsernameField
          value={values.username}
          displayName={values.global_name}
          error={fieldErrors.username}
          onChange={(username) => setValue('username', username)}
        />

        <TextInput
          label={intl.string(t.FORM_LABEL_PASSWORD)}
          name="password"
          type="password"
          value={values.password}
          error={fieldErrors.password}
          autoComplete="new-password"
          revealable
          required
          onChange={(password) => setValue('password', password)}
        />

        <DateOfBirthField
          value={values.date_of_birth}
          error={fieldErrors.date_of_birth}
          onChange={(dateOfBirth) => setValue('date_of_birth', dateOfBirth)}
        />

        <ConsentFields
          location={location}
          hasConsent={hasConsent}
          wantsEmails={wantsEmails}
          onConsentChange={registration.setHasConsent}
          onEmailsChange={registration.setWantsEmails}
        />

        <Tooltip text={isWaitingForConsent ? intl.string(t.TERMS_PRIVACY_OPT_IN_TOOLTIP) : null} asContainer tag="div">
          <Button
            text={intl.string(t.CREATE_ACCOUNT)}
            type="submit"
            fullWidth
            loading={registration.isPending}
            disabled={location === null || !hasConsent || registration.isCoolingDown}
          />
        </Tooltip>

        {registration.error && (
          <Text variant="body-xs/normal" color="text-feedback-critical" role="alert">
            {registration.error}
          </Text>
        )}

        <AuthLink
          text={intl.string(t.ALREADY_HAVE_ACCOUNT_LOGIN)}
          onClick={() => navigate(LOGIN_PATH, { state: { email: values.email } })}
        />
      </form>
    </AuthBox>
  );
};
