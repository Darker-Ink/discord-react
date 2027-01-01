import { intl, t } from '@discord/i18n';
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
    title={intl.string(t.USER_SETTINGS_ACCOUNT_CHANGE_EMAIL_COMPLETE_TITLE)}
    actions={[{ text: intl.string(t.OKAY), variant: 'primary', onClick: props.onClose }]}
  >
    <Text className={styles.text} variant="body-md/normal">
      {intl.format(t.USER_SETTINGS_ACCOUNT_CHANGE_EMAIL_COMPLETE_DESCRIPTION, { email: email ?? '' })}
    </Text>

    <Text className={styles.tip} variant="body-sm/normal">
      {intl.string(t.USER_SETTINGS_ACCOUNT_CHANGE_EMAIL_CHECK_SPAM)}
    </Text>
  </ExpressiveModal>
);
