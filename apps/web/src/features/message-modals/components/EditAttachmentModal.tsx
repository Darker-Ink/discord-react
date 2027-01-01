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
      title="Modify Attachment"
      actions={[
        { text: 'Cancel', variant: 'secondary', onClick: props.onClose },
        { text: 'Save', variant: 'primary', onClick: save },
      ]}
    >
      <Stack gap={24}>
        <Stack gap={16}>
          <AttachmentPreview attachment={attachment} />

          <TextInput
            label="Filename"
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
              label="Description (Alt Text)"
              placeholder="Add a description"
              maxLength={MAX_DESCRIPTION_LENGTH}
              value={description}
              onChange={(value) => setDescription(value)}
            />
          )}
        </Stack>

        {canBeSpoiler && (
          <Checkbox
            label="Mark as spoiler"
            checked={isSpoiler || hasSpoilerName}
            disabled={hasSpoilerName}
            onChange={setIsSpoiler}
          />
        )}
      </Stack>
    </Modal>
  );
};
