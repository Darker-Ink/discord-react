import { intl, t } from '@discord/i18n';
import { Modal, TextButton, type ModalRenderProps } from 'discord-mana';

interface OnWaitlistStepProps extends ModalRenderProps {
  school: string;
  onRestart: () => void;
}

export const OnWaitlistStep = ({ school, onRestart, ...props }: OnWaitlistStepProps) => (
  <Modal
    {...props}
    title={intl.string(t.HUB_WAITLIST_MODAL_JOINED_HEADER)}
    subtitle={intl.format(t.HUB_WAITLIST_MODAL_JOINED_DESCRIPTION, { school })}
    actions={[]}
  >
    <TextButton variant="primary" text={intl.string(t.HUB_EMAIL_CONFIRMATION_DIFFERENT_EMAIL)} onClick={onRestart} />
  </Modal>
);
