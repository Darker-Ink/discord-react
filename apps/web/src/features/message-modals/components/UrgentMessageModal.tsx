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
      title="Urgent Message"
      subtitle="There's an official message from the Discord team that needs your attention."
      actions={[{ text: 'Okay', onClick: open }]}
    />
  );
};
