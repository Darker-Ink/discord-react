import { useState } from 'react';
import { ConfirmModal, type ModalRenderProps } from 'discord-mana';
import { addReminder } from '@/features/message-modals/lib/reminders';
import { DateTimeFields } from '@/shared/components/DateTimeFields';
import type { MessageReference } from '@discord/core';
import { intl, t } from '@discord/i18n';

interface CustomReminderModalProps extends ModalRenderProps {
  message: MessageReference;

  /** The user sees the reminder already. */
  isQuiet?: boolean;
}

export const CustomReminderModal = ({ message, isQuiet, ...props }: CustomReminderModalProps) => {
  const [openedAt] = useState(() => new Date());
  const [date, setDate] = useState(openedAt);

  return (
    <ConfirmModal
      {...props}
      title={intl.string(t.MESSAGE_REMINDERS_SET_CUSTOM)}
      confirmText={intl.string(t.SAVE)}
      variant="primary"
      onConfirm={() => void addReminder(message, date, { isQuiet })}
    >
      <DateTimeFields value={date} onChange={setDate} minDate={openedAt} gap={8} />
    </ConfirmModal>
  );
};
