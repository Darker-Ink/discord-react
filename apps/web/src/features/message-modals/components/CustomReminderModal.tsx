import { useState } from 'react';
import { ConfirmModal, type ModalRenderProps } from 'discord-mana';
import { addReminder } from '@/features/message-modals/lib/reminders';
import { DateTimeFields } from '@/shared/components/DateTimeFields';
import type { MessageReference } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';

interface CustomReminderModalProps extends ModalRenderProps {
  message: MessageReference;

  /** Opens the inbox on the reminders, for when there are too many. */
  onManage?: () => void;
}

export const CustomReminderModal = ({ message, onManage, ...props }: CustomReminderModalProps) => {
  const [openedAt] = useState(() => new Date());
  const [date, setDate] = useState(openedAt);

  return (
    <ConfirmModal
      {...props}
      title={intl.string(t.MESSAGE_REMINDERS_SET_CUSTOM)}
      confirmText={intl.string(t.SAVE)}
      variant="primary"
      onConfirm={() => void addReminder(message, date, onManage)}
    >
      <DateTimeFields value={date} onChange={setDate} minDate={openedAt} gap={8} />
    </ConfirmModal>
  );
};
