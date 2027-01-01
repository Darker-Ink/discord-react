import { DateTimeFields } from '@/shared/components/DateTimeFields';
import { getEarliestSchedule, getLatestSchedule, getScheduleError } from '@/features/message-modals/lib/schedule';
import styles from './MessageScheduleFields.module.css';

interface ScheduleFieldsProps {
  value: Date;
  onChange: (value: Date) => void;

  /** Set when it moves a message that's already scheduled. */
  scheduledMessageId?: string;
}

export const ScheduleFields = ({ value, onChange, scheduledMessageId }: ScheduleFieldsProps) => (
  <div className={styles.fields}>
    <DateTimeFields
      value={value}
      onChange={onChange}
      minDate={getEarliestSchedule()}
      maxDate={getLatestSchedule(scheduledMessageId)}
      error={getScheduleError(value, scheduledMessageId)}
    />
  </div>
);
