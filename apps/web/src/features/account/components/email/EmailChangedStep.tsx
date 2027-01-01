import { intl, t } from '@discord-react/intl';
import { ExpressiveModal, Text, type ModalRenderProps } from 'discord-mana';
import { EMAIL_PICTURE } from '@/features/account/lib/artwork';
import styles from './EmailText.module.css';

interface EmailChangedStepProps extends ModalRenderProps {
  email?: string | null;
}

export const EmailChangedStep = ({ email, ...props }: EmailChangedStepProps) => (
  <ExpressiveModal
    {...props}
    graphic={EMAIL_PICTURE}
    title="Confirm your new email"
    actions={[{ text: 'Okay', variant: 'primary', onClick: props.onClose }]}
  >
    <Text className={styles.text} variant="body-md/normal">
      {intl.format(t.USER_SETTINGS_ACCOUNT_CHANGE_EMAIL_COMPLETE_DESCRIPTION, { email: email ?? '' })}
    </Text>

    <Text className={styles.tip} variant="body-sm/normal">
      Didn't get the email? Make sure to check your spam folder.
    </Text>
  </ExpressiveModal>
);
