import { ExpressiveModal, type ModalRenderProps } from 'discord-mana';

const PICTURE =
  'https://cdn.discordapp.com/assets/content/88cde2b0ab4c8015cee8fdb8732b85b01df4fc78a75b3aa5e621539ea94b1803.svg';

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
      graphic={{ type: 'image', src: PICTURE }}
      title="Urgent Message"
      subtitle="There's an official message from the Discord team that needs your attention."
      actions={[{ text: 'Okay', onClick: open }]}
    />
  );
};
