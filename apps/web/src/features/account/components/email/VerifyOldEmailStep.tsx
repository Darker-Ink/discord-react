import { intl, t } from '@discord-react/intl';
import { showToast, Text, type ModalRenderProps } from 'discord-mana';
import { errorMessage, FormModalFrame, useSubmit } from '@/features/modals';
import { EMAIL_PICTURE } from '@/features/account/lib/artwork';
import { client } from '@/shared/lib/client';
import styles from './EmailText.module.css';

interface VerifyOldEmailStepProps extends ModalRenderProps {
  email?: string | null;
  onNext: () => void;
}

export const VerifyOldEmailStep = ({ email, onNext, ...props }: VerifyOldEmailStepProps) => {
  const form = useSubmit(async () => {
    try {
      await client.account.sendEmailCode();
      onNext();
    } catch (error) {
      showToast({ text: errorMessage(error), variant: 'critical' });
    }
  });

  return (
    <FormModalFrame
      {...props}
      form={form}
      graphic={EMAIL_PICTURE}
      title="Verify email address"
      submitText="Send Verification Code"
    >
      <Text className={styles.text} variant="body-md/normal" tag="div">
        {intl.format(t.USER_SETTINGS_ACCOUNT_CHANGE_EMAIL_SEND_DESCRIPTION_NO_LINK, { oldEmail: email ?? '' })}
      </Text>
    </FormModalFrame>
  );
};
