import { showToast, type APIAttachment, type ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
import { client } from '@/shared/lib/client';
import type { MessageReference } from '@discord-react/core';
import styles from './MarkAsNotSensitiveModal.module.css';

type HiddenMedia = Pick<APIAttachment, 'id' | 'filename' | 'url' | 'description' | 'content_type'>;

interface MarkAsNotSensitiveModalProps extends ModalRenderProps {
  message: MessageReference;
  attachments: HiddenMedia[];

  /** The filter stopped their own upload, so the message was never sent. */
  isOwnUpload?: boolean;
}

const MediaPreview = ({ media }: { media: HiddenMedia }) => {
  const isVideo = media.content_type?.startsWith('video/');

  return (
    <div className={styles.preview}>
      {isVideo ? (
        <video className={styles.media} src={media.url} controls />
      ) : (
        <img className={styles.media} src={media.url} alt={media.description ?? ''} />
      )}
    </div>
  );
};

export const MarkAsNotSensitiveModal = ({
  message,
  attachments,
  isOwnUpload = false,
  ...props
}: MarkAsNotSensitiveModalProps) => {
  const report = async () => {
    await (isOwnUpload
      ? client.reports.reportOwnNotSensitive(message, attachments)
      : client.reports.reportNotSensitive(message, attachments));

    showToast({ text: 'Thanks for letting us know!', variant: 'success' });
  };

  return (
    <FormModal
      {...props}
      title="Mark as not sensitive"
      subtitle="Help improve our sensitive content filters by forwarding this media to Discord."
      submitText="Confirm"
      onSubmit={report}
    >
      {/* There's nothing to show of an upload that was stopped. */}
      {!isOwnUpload && attachments.map((media) => <MediaPreview key={media.id} media={media} />)}
    </FormModal>
  );
};
