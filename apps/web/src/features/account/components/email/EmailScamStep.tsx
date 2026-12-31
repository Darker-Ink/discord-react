import { ExpressiveModal, Text, type ModalRenderProps } from 'discord-mana';
import { ExternalLink } from '@/shared/components/ExternalLink';
import { SCAM_ALERT_ARTWORK } from '@/features/account/lib/artwork';
import { SCAMS_URL } from '@/features/account/lib/emailChange';
import styles from './EmailText.module.css';

interface EmailScamStepProps extends ModalRenderProps {
  onNext: () => void;
}

export const EmailScamStep = ({ onNext, ...props }: EmailScamStepProps) => (
  <ExpressiveModal
    {...props}
    graphic={SCAM_ALERT_ARTWORK}
    title="Potential scam alert!"
    actions={[
      { text: 'I know the risks, continue', variant: 'secondary', onClick: onNext },
      { text: 'Cancel', variant: 'primary', onClick: props.onClose },
    ]}
  >
    <Text className={styles.text} variant="body-md/normal">
      <span>
        This sounds very similar to common scams going around! Changing your email address can give someone else access
        to your account - <ExternalLink href={SCAMS_URL}>learn more about trending scams here</ExternalLink>.
      </span>

      <span>Discord will never ask you to change your email - report anyone who asks you to do this.</span>
    </Text>
  </ExpressiveModal>
);
