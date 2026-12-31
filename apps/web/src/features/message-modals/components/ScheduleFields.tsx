import { DateTimeFields } from '@/shared/components/DateTimeFields';
import { getEarliestSchedule, getLatestSchedule, getScheduleError } from '@/features/message-modals/lib/schedule';

interface ScheduleFieldsProps {
  value: Date;
  onChange: (value: Date) => void;

  /** Set when it moves a message that's already scheduled. */
  scheduledMessageId?: string;
}

export const ScheduleFields = ({ value, onChange, scheduledMessageId }: ScheduleFieldsProps) => (
  <DateTimeFields
    value={value}
    onChange={onChange}
    minDate={getEarliestSchedule()}
    maxDate={getLatestSchedule(scheduledMessageId)}
    error={getScheduleError(value, scheduledMessageId)}
  />
);
