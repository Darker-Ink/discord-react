import { useState } from 'react';
import { ExpressiveModal, InlineNotice, type ModalRenderProps } from 'discord-mana';
import { useSubmit } from '@/features/modals';
import { resendVerificationEmail } from '@/features/account/lib/actions';
import { EMAIL_ARTWORK } from '@/features/account/lib/artwork';

export interface VerifyEmailModalProps extends ModalRenderProps {
  email?: string | null;

  /** Opens the modal to change it. */
  onChangeEmail: () => void;
}

/** For someone whose email isn't verified yet. */
export const VerifyEmailModal = ({ email, onChangeEmail, ...props }: VerifyEmailModalProps) => {
  const [isResent, setIsResent] = useState(false);
  const { submit: resend, isPending, error } = useSubmit(resendVerificationEmail, () => setIsResent(true));

  const changeEmail = () => {
    props.onClose();
    onChangeEmail();
  };

  return (
    <ExpressiveModal
      {...props}
      graphic={EMAIL_ARTWORK}
      title="Verify by Email"
      subtitle={
        isResent ? (
          <>
            We have sent you a new verification email to <strong>{email}</strong>, please check both your inbox and spam
            folder.
          </>
        ) : (
          'Please check your email and follow the instructions to verify your account. If you did not receive an email or if it expired, you can resend one.'
        )
      }
      actions={[
        { text: 'Resend Email', variant: 'secondary', loading: isPending, onClick: () => void resend() },
        { text: 'Change Email', variant: 'primary', onClick: changeEmail },
      ]}
    >
      {error && <InlineNotice type="critical" role="alert" message={error} />}
    </ExpressiveModal>
  );
};
