import { ExpressiveModal, Text, type ModalRenderProps } from 'discord-mana';
import { EMAIL_ARTWORK } from '@/features/account/lib/artwork';
import styles from './EmailText.module.css';

interface EmailChangedStepProps extends ModalRenderProps {
  email?: string | null;
}

export const EmailChangedStep = ({ email, ...props }: EmailChangedStepProps) => (
  <ExpressiveModal
    {...props}
    graphic={EMAIL_ARTWORK}
    title="Confirm your new email"
    actions={[{ text: 'Okay', variant: 'primary', onClick: props.onClose }]}
  >
    <Text className={styles.text} variant="body-md/normal">
      <span>
        To finish, we sent a verification email to: <strong>{email}</strong>
      </span>
    </Text>

    <Text className={styles.tip} variant="body-sm/normal">
      Didn't get the email? Make sure to check your spam folder.
    </Text>
  </ExpressiveModal>
);
