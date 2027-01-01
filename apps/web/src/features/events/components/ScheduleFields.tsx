import type { EventSchedule, Repeat } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import clsx from 'clsx';
import { Select, type ListboxOption } from 'discord-mana';
import { addHours } from '@/features/events/lib/dates';
import { getRepeatOptions } from '@/features/events/lib/recurrence';
import { DateTimeFields } from '@/shared/components/DateTimeFields';
import styles from './ScheduleFields.module.css';

interface ScheduleFieldsProps {
  schedule: EventSchedule;
  onStartChange: (start: Date) => void;
  onEndChange: (end: Date) => void;

  /** An event that started can't start at another time. */
  hasStarted?: boolean;

  /** Without it there's nothing to choose how often it repeats. */
  repeat?: Repeat;

  onRepeatChange?: (repeat: Repeat) => void;

  /** Events of a series can be planned further ahead. */
  isSeries: boolean;

  className?: string;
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
  className,
}: ScheduleFieldsProps) => {
  const lastDay = getLastDay(isSeries);

  return (
    <div className={clsx(styles.fields, className)}>
      <DateTimeFields
        dateLabel={intl.string(t.CREATE_EVENT_START_DATE_LABEL)}
        timeLabel={intl.string(t.CREATE_EVENT_START_TIME_LABEL)}
        value={start}
        onChange={onStartChange}
        minDate={hasStarted ? undefined : new Date()}
        maxDate={lastDay}
        disabled={hasStarted}
      />

      {end && (
        <DateTimeFields
          dateLabel={intl.string(t.CREATE_EVENT_END_DATE_LABEL)}
          timeLabel={intl.string(t.CREATE_EVENT_END_TIME_LABEL)}
          value={end}
          onChange={onEndChange}
          minDate={start}
          maxDate={addHours(lastDay, 24)}
        />
      )}

      {repeat && (
        <Select<ListboxOption<Repeat>>
          label={intl.string(t.CREATE_EVENT_RECUR_LABEL)}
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
