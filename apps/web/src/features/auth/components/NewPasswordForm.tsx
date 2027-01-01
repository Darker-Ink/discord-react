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
      throw new FormError('', { password: 'Password is required.' });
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
        <AuthHeader title="Change Your Password" />
        {generalError && <InlineNotice type="critical" role="alert" message={generalError} />}

        <div className={styles.field}>
          <TextInput
            label="New Password"
            name="password"
            type="password"
            value={password}
            error={passwordError}
            autoComplete="new-password"
            revealable
            required
            onChange={onChange}
          />
        </div>

        <ButtonGroup direction="vertical" fullWidth>
          <Button text="Change Password" type="submit" loading={form.isPending} />

          {canCancel() && (
            <Button variant="secondary" text="Cancel" loading={form.isPending} onClick={() => navigate(LOGIN_PATH)} />
          )}
        </ButtonGroup>
      </form>
    </AuthBox>
  );
};
