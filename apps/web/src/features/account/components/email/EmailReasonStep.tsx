import { ExpressiveModal, RadioGroup, type ModalRenderProps } from 'discord-mana';
import { EMAIL_PICTURE } from '@/features/account/lib/artwork';
import { EMAIL_CHANGE_REASONS, type EmailChangeReason } from '@/features/account/lib/emailChange';

interface EmailReasonStepProps extends ModalRenderProps {
  reason?: EmailChangeReason;
  onReasonChange: (reason: EmailChangeReason) => void;
  onNext: () => void;
}

/** Only here to warn about scams. The answer isn't sent anywhere. */
export const EmailReasonStep = ({ reason, onReasonChange, onNext, ...props }: EmailReasonStepProps) => (
  <ExpressiveModal
    {...props}
    graphic={EMAIL_PICTURE}
    title="Why are you changing your email?"
    actions={[
      { text: 'Cancel', variant: 'secondary', onClick: props.onClose },
      { text: 'Continue', variant: 'primary', disabled: !reason, onClick: onNext },
    ]}
  >
    <RadioGroup
      aria-label="Why are you changing your email?"
      options={EMAIL_CHANGE_REASONS}
      value={reason}
      onChange={onReasonChange}
    />
  </ExpressiveModal>
);
