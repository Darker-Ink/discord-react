import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import {
  CheckboxGroup,
  Modal,
  ShieldIcon,
  showToast,
  tokens,
  type APIAttachment,
  type ModalRenderProps,
} from 'discord-mana';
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
  const [selectedIds, setSelectedIds] = useState(() => (attachments.length === 1 ? [attachments[0].id] : []));
  const [isReporting, setIsReporting] = useState(false);

  // An upload is stopped as a whole, so only they know which of the files is fine.
  const needsSelection = isOwnUpload && attachments.length > 1;
  const reported = needsSelection ? attachments.filter(({ id }) => selectedIds.includes(id)) : attachments;

  const report = async () => {
    setIsReporting(true);

    try {
      await (isOwnUpload
        ? client.reports.reportOwnNotSensitive(message, reported)
        : client.reports.reportNotSensitive(message, reported));

      showToast({
        text: intl.string(t.OBSCURED_CONTENT_MARK_FALSE_POSITIVE_SUCCESS),
        icon: ShieldIcon,
        iconColor: tokens.colors.ICON_BRAND,
      });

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
          disabled: isReporting || reported.length === 0,
          onClick: report,
        },
      ]}
    >
      {/* There's nothing to show of an upload that was stopped. */}
      {!isOwnUpload && attachments.length === 1 && <MediaPreview media={attachments[0]} />}

      {needsSelection && (
        <CheckboxGroup
          label={intl.string(t.SENDER_BLOCKED_MEDIA_FALSE_POSITIVE_SELECT_LABEL)}
          options={attachments.map(({ id, filename }) => ({ value: id, label: filename }))}
          selectedValues={selectedIds}
          disabled={isReporting}
          onChange={setSelectedIds}
        />
      )}
    </Modal>
  );
};
