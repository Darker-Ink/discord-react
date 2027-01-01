import { intl, t } from '@discord/i18n';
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
      title={wasPublished ? intl.string(t.MODIFY_FOLLOWED_NEWS_HEADER) : intl.string(t.DELETE_MESSAGE_TITLE)}
      subtitle={wasPublished ? intl.string(t.DELETE_FOLLOWED_NEWS_BODY) : intl.string(t.DELETE_MESSAGE_BODY)}
      actions={[
        { text: intl.string(t.CANCEL), variant: 'secondary', onClick: props.onClose },
        { text: intl.string(t.DELETE), variant: 'critical-primary', onClick: confirm },
      ]}
    >
      <Stack gap={20}>
        <MessagePreview message={message} />

        {onReport && (
          <Checkbox label={intl.string(t.DELETE_MESSAGE_REPORT)} checked={shouldReport} onChange={setShouldReport} />
        )}

        {showShiftTip && <ProTip>{intl.format(t.DELETE_MESSAGE_CONTEXT_MENU_HINT, {})}</ProTip>}
      </Stack>
    </Modal>
  );
};
