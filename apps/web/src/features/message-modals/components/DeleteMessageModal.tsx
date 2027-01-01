import { useState } from 'react';
import { Checkbox, Modal, Stack, type APIMessage, type ModalRenderProps } from 'discord-mana';
import { isPublished } from '@/features/message-modals/lib/messages';
import { runInBackground } from '@/features/message-modals/lib/runInBackground';
import { MessagePreview } from '@/shared/components/MessagePreview';
import { ProTip } from '@/shared/components/ProTip';
import { client } from '@/shared/lib/client';

interface DeleteMessageModalProps extends ModalRenderProps {
  message: APIMessage;

  /** Mentions that holding shift skips this. For when it wasn't opened with the Delete key. */
  showShiftTip?: boolean;

  /** Offers to report the message too. Call `onDone` when the report is sent or closed, so it can be deleted. */
  onReport?: (onDone: () => void) => void;
}

export const DeleteMessageModal = ({ message, showShiftTip = false, onReport, ...props }: DeleteMessageModalProps) => {
  const [shouldReport, setShouldReport] = useState(false);
  const wasPublished = isPublished(message);

  const confirm = () => {
    const deleteNow = () => runInBackground(() => client.messages.delete(message));

    if (shouldReport && onReport) {
      onReport(deleteNow);
    } else {
      deleteNow();
    }

    props.onClose();
  };

  return (
    <Modal
      {...props}
      title={wasPublished ? 'Are you sure?' : 'Delete Message'}
      subtitle={
        wasPublished
          ? 'This message will be deleted in all servers following this channel. It may take some time before it’s removed from all servers.'
          : 'Are you sure you want to delete this message?'
      }
      actions={[
        { text: 'Cancel', variant: 'secondary', onClick: props.onClose },
        { text: 'Delete', variant: 'critical-primary', onClick: confirm },
      ]}
    >
      <Stack gap={20}>
        <MessagePreview message={message} />

        {onReport && (
          <Checkbox
            label="Report to Discord's Trust & Safety team."
            checked={shouldReport}
            onChange={setShouldReport}
          />
        )}

        {showShiftTip && (
          <ProTip>
            You can hold down shift when clicking <strong>delete message</strong> to bypass this confirmation entirely.
          </ProTip>
        )}
      </Stack>
    </Modal>
  );
};
