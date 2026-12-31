import { useState } from 'react';
import { showToast, type ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
import { moveScheduledMessage } from '@/features/message-modals/lib/actions';
import { getScheduleError } from '@/features/message-modals/lib/schedule';
import { ScheduleFields } from './ScheduleFields';

interface EditScheduledMessageModalProps extends ModalRenderProps {
  scheduledMessageId: string;
  value: Date;
}

export const EditScheduledMessageModal = ({ scheduledMessageId, value, ...props }: EditScheduledMessageModalProps) => {
  const [date, setDate] = useState(value);

  const save = async () => {
    await moveScheduledMessage(scheduledMessageId, date);
    showToast({ text: 'Scheduled message updated', variant: 'success' });
  };

  return (
    <FormModal
      {...props}
      size="md"
      title="Update Scheduled Message"
      submitText="Update"
      canSubmit={getScheduleError(date, scheduledMessageId) === undefined}
      onSubmit={save}
    >
      <ScheduleFields value={date} onChange={setDate} scheduledMessageId={scheduledMessageId} />
    </FormModal>
  );
};
