import { useEffect, useRef, useState } from 'react';
import { intl, t } from '@discord/i18n';
import { ExpressiveModal, showToast, Stack, TextInput, type ModalRenderProps } from 'discord-mana';
import { errorMessage, FormModalFrame, getFieldErrors, useFormSubmit } from '@/features/modals';
import { PasswordField } from '@/features/account/components/PasswordField';
import { EMAIL_ARTWORK } from '@/shared/lib/artwork';
import { isEmailReverification } from '@/features/account/lib/requiredActions';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

/** How long the message that it was sent again stays. */
const CLOSE_DELAY = 3000;

export interface VerifyEmailModalProps extends ModalRenderProps {
  /** Without one it asks for it first. */
  email?: string | null;
}

/** For someone whose email isn't verified yet. */
export const VerifyEmailModal = ({ email: initialEmail, ...props }: VerifyEmailModalProps) => {
  const [email, setEmail] = useState(initialEmail);
  const [isChanging, setIsChanging] = useState(!initialEmail);
  const [isResent, setIsResent] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [password, setPassword] = useState('');
  const isReverification = useClientStore('account', ({ requiredAction }) => isEmailReverification(requiredAction));
  const closeTimer = useRef<number>(undefined);

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  const resend = async () => {
    if (!isResent) {
      setIsResent(true);
      closeTimer.current = window.setTimeout(props.onClose, CLOSE_DELAY);
    }

    try {
      await client.account.resendVerificationEmail();
    } catch (error) {
      clearTimeout(closeTimer.current);
      setIsResent(false);
      showToast({ text: errorMessage(error), variant: 'critical' });
    }
  };

  const startChanging = () => {
    clearTimeout(closeTimer.current);
    setIsResent(false);
    setIsChanging(true);
  };

  const form = useFormSubmit(
    async () => {
      try {
        await client.account.updateAccount({ email: newEmail, password });
      } catch (error) {
        const { email: emailError, password: passwordError } = getFieldErrors(error);

        if (!emailError && !passwordError) {
          showToast({ text: intl.string(t.ERROR_GENERIC_TITLE), variant: 'critical' });
          setIsChanging(!email);
        }

        throw error;
      }
    },
    () => {
      setEmail(newEmail);
      setIsChanging(false);
    },
    ['email', 'password'],
  );

  if (isChanging) {
    return (
      <FormModalFrame
        {...props}
        form={{ ...form, error: undefined }}
        graphic={EMAIL_ARTWORK}
        title={intl.string(t.VERIFY_BY_EMAIL)}
        subtitle={intl.string(t.ENTER_EMAIL_BODY)}
        submitText={intl.string(t.VERIFY_ACCOUNT)}
        canSubmit={newEmail !== '' && password !== ''}
        cancelText={null}
      >
        <Stack gap={20} padding={{ bottom: 8 }}>
          <TextInput
            label={intl.string(t.FORM_LABEL_EMAIL)}
            autoComplete="email"
            autoFocus
            value={newEmail}
            error={form.fieldErrors.email}
            onChange={setNewEmail}
          />

          <PasswordField value={password} error={form.fieldErrors.password} onChange={setPassword} />
        </Stack>
      </FormModalFrame>
    );
  }

  return (
    <ExpressiveModal
      {...props}
      graphic={EMAIL_ARTWORK}
      title={intl.string(t.VERIFY_BY_EMAIL)}
      subtitle={
        isResent ? intl.format(t.VERIFY_EMAIL_BODY_RESENT, { email: email ?? '' }) : intl.string(t.VERIFY_EMAIL_BODY)
      }
      actions={[
        { text: intl.string(t.RESEND_EMAIL_SHORT), variant: 'secondary', onClick: () => void resend() },

        ...(isReverification
          ? []
          : [{ text: intl.string(t.CHANGE_EMAIL_SHORT), variant: 'primary' as const, onClick: startChanging }]),
      ]}
    />
  );
};
