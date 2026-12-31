import { Text, type ModalRenderProps } from 'discord-mana';
import { AccountFormModal } from '@/features/account/components/form/AccountFormModal';
import { useFormSubmit } from '@/features/account/hooks/useFormSubmit';
import { sendEmailCode } from '@/features/account/lib/actions';
import { EMAIL_ARTWORK } from '@/features/account/lib/artwork';
import styles from './EmailText.module.css';

interface VerifyOldEmailStepProps extends ModalRenderProps {
  email?: string | null;
  onNext: () => void;
}

export const VerifyOldEmailStep = ({ email, onNext, ...props }: VerifyOldEmailStepProps) => {
  const form = useFormSubmit(sendEmailCode, onNext);

  return (
    <AccountFormModal
      {...props}
      form={form}
      graphic={EMAIL_ARTWORK}
      title="Verify email address"
      submitText="Send Verification Code"
    >
      <Text className={styles.text} variant="body-md/normal">
        <span>
          We’ll need to verify your old email address, <strong>{email}</strong>, in order to change it.
        </span>

        <span>Lost access to your email? Please contact your email provider to regain access.</span>
      </Text>
    </AccountFormModal>
  );
};
