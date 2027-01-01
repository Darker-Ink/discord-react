import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import { Modal, showToast, type ModalRenderProps } from 'discord-mana';
import { errorMessage } from '@/features/modals';
import { moveScheduledMessage } from '@/features/message-modals/lib/actions';
import { getScheduleError } from '@/features/message-modals/lib/schedule';
import { showInboxTip } from '@/shared/lib/inboxTip';
import { ScheduleFields } from './ScheduleFields';

interface EditScheduledMessageModalProps extends ModalRenderProps {
  scheduledMessageId: string;
  value: Date;
}

export const EditScheduledMessageModal = ({ scheduledMessageId, value, ...props }: EditScheduledMessageModalProps) => {
  const [date, setDate] = useState(value);
  const [isSaving, setIsSaving] = useState(false);
  const { onClose } = props;

  const save = async () => {
    setIsSaving(true);

    try {
      await moveScheduledMessage(scheduledMessageId, date);

      showInboxTip({ text: intl.string(t.SCHEDULED_MESSAGES_SUCCESSFULLY_EDITED), icon: 'clock' });
      onClose();
    } catch (error) {
      showToast({
        text: intl.formatToPlainString(t.SCHEDULED_MESSAGES_FAILED_TO_EDIT, { error: errorMessage(error) }),
        variant: 'critical',
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      {...props}
      size="md"
      title={intl.string(t.SCHEDULED_MESSAGES_UPDATE_MESSAGE)}
      actions={[
        { text: intl.string(t.CANCEL), variant: 'secondary', onClick: onClose },
        {
          text: intl.string(t.UPDATE),
          variant: 'primary',
          loading: isSaving,
          disabled: getScheduleError(date, scheduledMessageId) !== undefined,
          onClick: save,
        },
      ]}
    >
      <ScheduleFields value={date} onChange={setDate} scheduledMessageId={scheduledMessageId} />
    </Modal>
  );
};
