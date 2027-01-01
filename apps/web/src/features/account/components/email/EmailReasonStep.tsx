import { intl, t } from '@discord/i18n';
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
    title={intl.string(t.EMAIL_CHANGE_REASONING_HEADER)}
    actions={[
      { text: intl.string(t.CANCEL), variant: 'secondary', onClick: props.onClose },
      { text: intl.string(t.CONTINUE), variant: 'primary', disabled: !reason, onClick: onNext },
    ]}
  >
    <RadioGroup
      aria-label={intl.string(t.EMAIL_CHANGE_REASONING_HEADER)}
      options={EMAIL_CHANGE_REASONS.map(({ value, name }) => ({ value, name: intl.string(name) }))}
      value={reason}
      onChange={onReasonChange}
    />
  </ExpressiveModal>
);
