import { intl, t } from '@discord-react/intl';
import { Button, ButtonGroup, InlineNotice, TextInput } from 'discord-mana';
import { useLocation } from 'wouter';
import errorUrl from '@/features/auth/assets/reset-password-error.svg?url';
import imageUrl from '@/features/auth/assets/reset-password.svg?url';
import { getGeneralError } from '@/features/auth/lib/getGeneralError';
import { FormError, useFormSubmit } from '@/features/modals';
import { LOGIN_PATH } from '@/shared/lib/routes';
import { AuthBox } from './AuthBox';
import { AuthHeader } from './AuthHeader';
import styles from './NewPasswordForm.module.css';

/** The user came here from the login, so they can go back. */
const canCancel = () => new URLSearchParams(window.location.search).has('from_login');

interface NewPasswordFormProps {
  password: string;
  onChange: (password: string) => void;
  onSubmit: () => Promise<void>;
}

export const NewPasswordForm = ({ password, onChange, onSubmit }: NewPasswordFormProps) => {
  const [, navigate] = useLocation();

  const form = useFormSubmit(() => {
    if (password === '') {
      throw new FormError('', { password: intl.string(t.PASSWORD_REQUIRED) });
    }

    return onSubmit();
  });

  const passwordError = form.fieldErrors.password;
  const generalError = getGeneralError(form, ['password']);

  return (
    <AuthBox>
      <form
        className={styles.form}
        onSubmit={(event) => {
          event.preventDefault();
          void form.submit();
        }}
      >
        <img className={styles.image} src={passwordError || generalError ? errorUrl : imageUrl} alt="" />
        <AuthHeader title={intl.string(t.RESET_PASSWORD_TITLE)} />
        {generalError && <InlineNotice type="critical" role="alert" message={generalError} />}

        <TextInput
          label={intl.string(t.FORM_LABEL_NEW_PASSWORD)}
          name="password"
          type="password"
          value={password}
          error={passwordError}
          autoComplete="new-password"
          revealable
          required
          onChange={onChange}
        />

        <ButtonGroup direction="vertical" fullWidth>
          <Button text={intl.string(t.CHANGE_PASSWORD)} type="submit" loading={form.isPending} />

          {canCancel() && (
            <Button
              variant="secondary"
              text={intl.string(t.CANCEL)}
              loading={form.isPending}
              onClick={() => navigate(LOGIN_PATH)}
            />
          )}
        </ButtonGroup>
      </form>
    </AuthBox>
  );
};
