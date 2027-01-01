import { intl, t } from '@discord/i18n';
import { Text, type APIAttachment, type APIMessage, type ModalRenderProps } from 'discord-mana';
import { LegacyConfirmModal } from '@/features/modals';
import { client } from '@/shared/lib/client';
import styles from './RemoveAttachmentModal.module.css';

interface RemoveAttachmentModalProps extends ModalRenderProps {
  message: APIMessage;
  attachment: APIAttachment;
}

export const RemoveAttachmentModal = ({ message, attachment, ...props }: RemoveAttachmentModalProps) => {
  const remove = () => {
    const remaining = (message.attachments ?? []).map(({ id }) => id).filter((id) => id !== attachment.id);

    void client.messages.setAttachments(message, remaining);
  };

  return (
    <LegacyConfirmModal
      {...props}
      title={intl.string(t.REMOVE_ATTACHMENT_TITLE)}
      confirmText={intl.string(t.REMOVE_ATTACHMENT_CONFIRM)}
      onConfirm={remove}
    >
      <Text variant="body-md/normal" className={styles.text}>
        {intl.string(t.REMOVE_ATTACHMENT_BODY)}
      </Text>
    </LegacyConfirmModal>
  );
};
