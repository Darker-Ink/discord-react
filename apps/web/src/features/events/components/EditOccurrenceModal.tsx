import { getEventSchedule } from '@discord-react/core';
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
  const error = end && end < start ? 'The end time must be after the start time.' : undefined;

  return (
    <FormModal
      {...props}
      title="Edit this Event"
      submitText="Save Event"
      canSubmit={hasChanges && !error}
      onSubmit={() => client.scheduledEvents.updateOccurrence(event, occurrenceId, schedule)}
    >
      <ScheduleFields
        schedule={schedule}
        onStartChange={(next) => setSchedule({ start: next, end: end && end < next ? addHours(next, 1) : end })}
        onEndChange={(next) => setSchedule({ start, end: next })}
        isSeries
        error={error}
      />
    </FormModal>
  );
};
