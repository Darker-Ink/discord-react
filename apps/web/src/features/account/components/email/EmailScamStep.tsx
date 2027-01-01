import { intl, t } from '@discord/i18n';
import { ExpressiveModal, Text, type ModalRenderProps } from 'discord-mana';
import { WARNING_ARTWORK } from '@/shared/lib/artwork';
import { SCAMS_URL } from '@/features/account/lib/emailChange';
import styles from './EmailText.module.css';

interface EmailScamStepProps extends ModalRenderProps {
  onNext: () => void;
}

export const EmailScamStep = ({ onNext, ...props }: EmailScamStepProps) => (
  <ExpressiveModal
    {...props}
    graphic={WARNING_ARTWORK}
    title={intl.string(t.EMAIL_CHANGE_REASONING_WARNING_HEADER)}
    actions={[
      { text: intl.string(t.EMAIL_CHANGE_REASONING_CONTINUE), variant: 'secondary', onClick: onNext },
      { text: intl.string(t.CANCEL), variant: 'primary', onClick: props.onClose },
    ]}
  >
    <Text className={styles.text} variant="body-md/normal">
      {intl.format(t.EMAIL_CHANGE_REASONING_IMPERSONATION_EDUCATION, { hcArticle: SCAMS_URL })}
    </Text>

    <Text className={styles.text} variant="body-md/normal">
      {intl.string(t.EMAIL_CHANGE_REASONING_DISCORD_NEVER_ASKS_FOR_EMAIL_CHANGE)}
    </Text>
  </ExpressiveModal>
);
