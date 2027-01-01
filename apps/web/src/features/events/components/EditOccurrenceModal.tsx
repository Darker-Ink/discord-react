import { getEventSchedule } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import type { ModalRenderProps } from 'discord-mana';
import { addHours } from '@/features/events/lib/dates';
import type { ScheduledEvent } from '@/features/events/lib/types';
import { FormModal } from '@/features/modals';
import { client } from '@/shared/lib/client';
import { ScheduleFields } from './ScheduleFields';
import styles from './EditOccurrenceModal.module.css';

interface EditOccurrenceModalProps extends ModalRenderProps {
  event: ScheduledEvent;
  occurrenceId: string;
}

/** Moves one event of a series. */
export const EditOccurrenceModal = ({ event, occurrenceId, ...props }: EditOccurrenceModalProps) => {
  const [initial] = useState(() => getEventSchedule(event, occurrenceId));
  const [schedule, setSchedule] = useState(initial);
  const { start, end } = schedule;

  const hasChanges = start.getTime() !== initial.start.getTime() || end?.getTime() !== initial.end?.getTime();

  // An end before the start moves along instead of being an error.
  const changeSchedule = (nextStart: Date, nextEnd: Date | null) => {
    setSchedule({ start: nextStart, end: nextEnd && nextEnd < nextStart ? addHours(nextStart, 1) : nextEnd });
  };

  // The modal closes without waiting, and nothing says when it didn't work.
  const save = () => {
    void client.scheduledEvents.updateOccurrence(event, occurrenceId, schedule).catch(() => undefined);
  };

  return (
    <FormModal
      {...props}
      title={intl.string(t.EDIT_THIS_EVENT)}
      submitText={intl.string(t.SAVE_EVENT)}
      canSubmit={hasChanges}
      onSubmit={save}
    >
      <ScheduleFields
        className={styles.schedule}
        schedule={schedule}
        onStartChange={(next) => changeSchedule(next, end)}
        onEndChange={(next) => changeSchedule(start, next)}
        isSeries
      />
    </FormModal>
  );
};
