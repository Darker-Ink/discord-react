import { intl, t } from '@discord/i18n';
import { ExpressiveModal, type ModalRenderProps } from 'discord-mana';
import { EMAIL_ARTWORK } from '@/shared/lib/artwork';

interface UrgentMessageModalProps extends ModalRenderProps {
  /** Opens the DM from Discord. */
  onOpenMessage: () => void;
}

export const UrgentMessageModal = ({ onOpenMessage, ...props }: UrgentMessageModalProps) => {
  const open = () => {
    onOpenMessage();
    void props.onClose();
  };

  return (
    <ExpressiveModal
      {...props}
      gradientColor="blue"
      graphic={EMAIL_ARTWORK}
      title={intl.string(t.SYSTEM_DM_URGENT_MESSAGE_MODAL_HEADER)}
      subtitle={intl.string(t.SYSTEM_DM_URGENT_MESSAGE_MODAL_BODY)}
      actions={[{ text: intl.string(t.OKAY), onClick: open }]}
    />
  );
};
