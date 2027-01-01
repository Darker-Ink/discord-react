import { getEventSchedule } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { useState } from 'react';
import type { ModalRenderProps } from 'discord-mana';
import { addHours } from '@/features/events/lib/dates';
import type { ScheduledEvent } from '@/features/events/lib/types';
import { FormModal } from '@/features/modals';
import { client } from '@/shared/lib/client';
import { ScheduleFields } from './ScheduleFields';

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

  return (
    <FormModal
      {...props}
      title={intl.string(t.EDIT_THIS_EVENT)}
      submitText={intl.string(t.SAVE_EVENT)}
      canSubmit={hasChanges}
      showsErrorAsText
      onSubmit={() => client.scheduledEvents.updateOccurrence(event, occurrenceId, schedule)}
    >
      <ScheduleFields
        schedule={schedule}
        onStartChange={(next) => changeSchedule(next, end)}
        onEndChange={(next) => changeSchedule(start, next)}
        isSeries
      />
    </FormModal>
  );
};
