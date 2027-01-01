import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import { Modal, type ModalRenderProps } from 'discord-mana';
import { getScheduleError, getSuggestedSchedule } from '@/features/message-modals/lib/schedule';
import { ScheduleFields } from './ScheduleFields';

interface ScheduleMessageModalProps extends ModalRenderProps {
  /** The time that's already chosen. */
  value?: Date;

  onSchedule: (date: Date) => void;

  /** Shows "Clear" instead of "Cancel". */
  onClear?: () => void;
}

/** Only picks the time. The message is scheduled when it's sent. */
export const ScheduleMessageModal = ({ value, onSchedule, onClear, ...props }: ScheduleMessageModalProps) => {
  const [date, setDate] = useState(() => value ?? getSuggestedSchedule());
  const { onClose } = props;

  const clear = () => {
    onClear?.();
    onClose();
  };

  const schedule = () => {
    onSchedule(date);
    onClose();
  };

  return (
    <Modal
      {...props}
      size="md"
      title={intl.string(t.SCHEDULED_MESSAGES_SCHEDULE_MESSAGE)}
      actions={[
        { text: onClear ? intl.string(t.CLEAR) : intl.string(t.CANCEL), variant: 'secondary', onClick: clear },
        {
          text: intl.string(t.SCHEDULED_MESSAGES_SET_SCHEDULE),
          variant: 'primary',
          disabled: getScheduleError(date) !== undefined,
          onClick: schedule,
        },
      ]}
    >
      <ScheduleFields value={date} onChange={setDate} />
    </Modal>
  );
};
