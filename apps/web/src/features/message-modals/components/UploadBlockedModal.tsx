import { Modal, Text, TextButton, type ModalRenderProps } from 'discord-mana';

interface UploadBlockedModalProps extends ModalRenderProps {
  /** Opens "Mark as not sensitive". */
  onReportMistake: () => void;
}

/** The server's filter thinks the media is sensitive. */
export const UploadBlockedModal = ({ onReportMistake, ...props }: UploadBlockedModalProps) => {
  const reportMistake = () => {
    props.onClose();
    onReportMistake();
  };

  return (
    <Modal
      {...props}
      title="Upload Failed"
      subtitle="Your message could not be sent. Discord detected that it may contain sensitive content, which is not allowed in this server."
      actions={[{ text: 'Dismiss', onClick: props.onClose }]}
    >
      <Text variant="body-md/normal">
        Did we make a mistake? <TextButton text="Let us know" textVariant="body-md/normal" onClick={reportMistake} />
      </Text>
    </Modal>
  );
};
