import { Select, type ListboxOption } from 'discord-mana';
import { addHours } from '@/features/events/lib/dates';
import type { Schedule } from '@/features/events/lib/occurrences';
import { getRepeatOptions, type Repeat } from '@/features/events/lib/recurrence';
import { DateTimeFields } from '@/shared/components/DateTimeFields';
import styles from './ScheduleFields.module.css';

interface ScheduleFieldsProps {
  schedule: Schedule;
  onStartChange: (start: Date) => void;
  onEndChange: (end: Date) => void;

  /** An event that started can't start at another time. */
  hasStarted?: boolean;

  /** Without it there's nothing to choose how often it repeats. */
  repeat?: Repeat;

  onRepeatChange?: (repeat: Repeat) => void;

  /** Events of a series can be planned further ahead. */
  isSeries: boolean;

  error?: string;
}

const getLastDay = (isSeries: boolean) => {
  const date = new Date();

  date.setFullYear(date.getFullYear() + (isSeries ? 5 : 1));

  return date;
};

/** The start, the end if there is one, and how often it repeats. */
export const ScheduleFields = ({
  schedule: { start, end },
  onStartChange,
  onEndChange,
  hasStarted,
  repeat,
  onRepeatChange,
  isSeries,
  error,
}: ScheduleFieldsProps) => {
  const lastDay = getLastDay(isSeries);

  return (
    <div className={styles.fields}>
      <DateTimeFields
        dateLabel="Start Date"
        timeLabel="Start Time"
        value={start}
        onChange={onStartChange}
        minDate={hasStarted ? undefined : new Date()}
        maxDate={lastDay}
        disabled={hasStarted}
        error={end ? undefined : error}
      />

      {end && (
        <DateTimeFields
          dateLabel="End Date"
          timeLabel="End Time"
          value={end}
          onChange={onEndChange}
          minDate={start}
          maxDate={addHours(lastDay, 24)}
          error={error}
        />
      )}

      {repeat && (
        <Select<ListboxOption<Repeat>>
          label="Event Frequency"
          required
          fullWidth
          selectionMode="single"
          options={getRepeatOptions(start, repeat)}
          value={repeat}
          onSelectionChange={(value) => value && onRepeatChange?.(value)}
        />
      )}
    </div>
  );
};
