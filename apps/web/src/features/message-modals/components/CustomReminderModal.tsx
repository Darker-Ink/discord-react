import { useState } from 'react';
import { showToast, type ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
import { createReminder } from '@/features/message-modals/lib/actions';
import type { MessageReference } from '@/features/message-modals/lib/messages';
import { getSuggestedSchedule } from '@/features/message-modals/lib/schedule';
import { DateTimeFields } from '@/shared/components/DateTimeFields';

interface CustomReminderModalProps extends ModalRenderProps {
  message: MessageReference;
}

export const CustomReminderModal = ({ message, ...props }: CustomReminderModalProps) => {
  const [date, setDate] = useState(getSuggestedSchedule);
  const [openedAt] = useState(() => new Date());

  const isPast = date <= openedAt;

  const save = async () => {
    await createReminder(message, date);
    showToast({ text: 'Reminder added.', variant: 'success' });
  };

  return (
    <FormModal {...props} title="Set Custom Reminder" submitText="Save" canSubmit={!isPast} onSubmit={save}>
      <DateTimeFields
        value={date}
        onChange={setDate}
        minDate={openedAt}
        error={isPast ? 'Pick a time in the future' : undefined}
      />
    </FormModal>
  );
};
