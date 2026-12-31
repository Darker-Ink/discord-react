import { useState } from 'react';
import { Checkbox, Stack, TextArea, TextInput, type ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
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

  onSave: (details: AttachmentDetails) => unknown;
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

  return (
    <FormModal
      {...props}
      title="Modify Attachment"
      submitText="Save"
      canSubmit={filename.trim() !== ''}
      onSubmit={() => onSave({ filename: filename.trim(), description, isSpoiler: isSpoiler || hasSpoilerName })}
    >
      <Stack gap={24}>
        <Stack gap={16}>
          <AttachmentPreview attachment={attachment} />

          <TextInput
            label="Filename"
            autoFocus={canRename}
            disabled={!canRename}
            value={filename}
            onChange={setFilename}
          />

          {isMedia && (
            <TextArea
              label="Description (Alt Text)"
              placeholder="Add a description"
              autoFocus={!canRename}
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
    </FormModal>
  );
};
