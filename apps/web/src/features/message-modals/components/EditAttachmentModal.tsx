import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import { Checkbox, Modal, Stack, TextArea, TextInput, type ModalRenderProps } from 'discord-mana';
import { AttachmentPreview, type PreviewableAttachment } from './AttachmentPreview';

/** A file that starts with this is a spoiler, whatever the checkbox says. */
const SPOILER_PREFIX = 'SPOILER_';

const MAX_DESCRIPTION_LENGTH = 1024;

export interface AttachmentDetails {
  filename: string;
  description: string;
  isSpoiler: boolean;
}

interface EditAttachmentModalProps extends ModalRenderProps {
  attachment: PreviewableAttachment & Partial<AttachmentDetails>;

  /** Files that were already sent can't be renamed. */
  canRename?: boolean;

  canBeSpoiler?: boolean;

  onSave: (details: AttachmentDetails) => void;
}

export const EditAttachmentModal = ({
  attachment,
  canRename = true,
  canBeSpoiler = true,
  onSave,
  ...props
}: EditAttachmentModalProps) => {
  const [filename, setFilename] = useState(attachment.filename);
  const [description, setDescription] = useState(attachment.description ?? '');
  const [isSpoiler, setIsSpoiler] = useState(attachment.isSpoiler ?? false);

  const hasSpoilerName = filename.startsWith(SPOILER_PREFIX);
  const isMedia = attachment.type === 'image' || attachment.type === 'video';

  const save = () => {
    onSave({ filename, description, isSpoiler: isSpoiler || hasSpoilerName });
    props.onClose();
  };

  return (
    <Modal
      {...props}
      title={intl.string(t.ATTACHMENT_UTILITIES_MODIFY)}
      actions={[
        { text: intl.string(t.CANCEL), variant: 'secondary', onClick: props.onClose },
        { text: intl.string(t.ATTACHMENT_MODAL_SAVE), variant: 'primary', onClick: save },
      ]}
    >
      <Stack gap={24}>
        <Stack gap={16}>
          <AttachmentPreview attachment={attachment} />

          <TextInput
            label={intl.string(t.UPLOAD_AREA_FILENAME)}
            disabled={!canRename}
            value={filename}
            onChange={setFilename}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                save();
              }
            }}
          />

          {isMedia && (
            <TextArea
              label={intl.string(t.ATTACHMENT_MODAL_IMAGE_DESCRIPTION_LABEL)}
              placeholder={intl.string(t.ATTACHMENT_MODAL_IMAGE_DESCRIPTION_PLACEHOLDER)}
              maxLength={MAX_DESCRIPTION_LENGTH}
              value={description}
              onChange={(value) => setDescription(value)}
            />
          )}
        </Stack>

        {canBeSpoiler && (
          <Checkbox
            label={intl.string(t.SPOILER_MARK_SELECTED)}
            checked={isSpoiler || hasSpoilerName}
            disabled={hasSpoilerName}
            onChange={setIsSpoiler}
          />
        )}
      </Stack>
    </Modal>
  );
};
