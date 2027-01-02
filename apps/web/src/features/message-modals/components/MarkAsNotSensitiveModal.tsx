import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import { Modal, ShieldIcon, showToast, tokens, type APIAttachment, type ModalRenderProps } from 'discord-mana';
import { client } from '@/shared/lib/client';
import type { MessageReference } from '@discord/core';
import styles from './MarkAsNotSensitiveModal.module.css';

export interface HiddenMedia extends Pick<APIAttachment, 'id' | 'filename' | 'url' | 'description' | 'content_type'> {
  isEmbed?: boolean;
}

interface MarkAsNotSensitiveModalProps extends ModalRenderProps {
  message: MessageReference;
  attachments: HiddenMedia[];

  /** The filter stopped their own upload, so the message was never sent. */
  isOwnUpload?: boolean;

  onReported?: () => void;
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
  onReported,
  ...props
}: MarkAsNotSensitiveModalProps) => {
  const [isReporting, setIsReporting] = useState(false);

  const report = async () => {
    setIsReporting(true);

    try {
      await (isOwnUpload
        ? client.reports.reportOwnNotSensitive(message, attachments)
        : client.reports.reportNotSensitive(message, attachments));

      showToast({
        text: intl.string(t.OBSCURED_CONTENT_MARK_FALSE_POSITIVE_SUCCESS),
        icon: ShieldIcon,
        iconColor: tokens.colors.ICON_BRAND,
      });

      onReported?.();
      props.onClose();
    } catch {
      showToast({ text: intl.string(t.ERROR_GENERIC_TITLE), variant: 'critical' });
    } finally {
      setIsReporting(false);
    }
  };

  return (
    <Modal
      {...props}
      title={intl.string(t.OBSCURED_CONTENT_MARK_FALSE_POSITIVE_MODAL_HEADER)}
      subtitle={intl.string(t.OBSCURED_CONTENT_MARK_FALSE_POSITIVE_MODAL_DESCRIPTION_V2)}
      actions={[
        { text: intl.string(t.CANCEL), variant: 'secondary', disabled: isReporting, onClick: props.onClose },
        {
          text: intl.string(t.CONFIRM),
          loading: isReporting,
          disabled: isReporting,
          onClick: report,
        },
      ]}
    >
      {/* There's nothing to show of an upload that was stopped. */}
      {!isOwnUpload && attachments.length === 1 && <MediaPreview media={attachments[0]} />}
    </Modal>
  );
};
