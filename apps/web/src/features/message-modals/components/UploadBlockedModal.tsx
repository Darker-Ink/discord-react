import { intl, t } from '@discord/i18n';
import { Modal, Text, type ModalRenderProps } from 'discord-mana';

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
      title={intl.string(t.UPLOAD_AREA_UPLOAD_FAILED_TITLE)}
      subtitle={intl.string(t.SENDER_BLOCKED_MEDIA_BOT_GUILD_MESSAGE_V2)}
      actions={[{ text: intl.string(t.DISMISS), onClick: props.onClose }]}
    >
      <Text variant="body-md/normal">
        {intl.format(t.OBSCURED_CONTENT_LEARN_MORE_FALSE_POSITIVE, { handleFalsePositiveHook: reportMistake })}
      </Text>
    </Modal>
  );
};
