import { intl, t } from '@discord-react/intl';
import { useMemo } from 'react';
import { DateInput, TimeInput, toMoment } from 'discord-mana';
import styles from './DateTimeFields.module.css';

export interface DateTimeFieldsProps {
  value: Date;
  onChange: (value: Date) => void;

  /** Days outside of these can't be picked. The time isn't checked, so use `error` for that. */
  minDate?: Date;

  maxDate?: Date;

  dateLabel?: string;
  timeLabel?: string;

  /** Minutes between the times in the list. */
  intervalInMinutes?: number;

  includeSeconds?: boolean;

  /** Starts with the time focused. */
  autoFocus?: boolean;

  /** Shown under the time. */
  error?: string;

  required?: boolean;
  disabled?: boolean;

  /** Between the two, in pixels. */
  gap?: 8 | 16;
}

/** A date and a time next to each other. */
export const DateTimeFields = ({
  value,
  onChange,
  minDate,
  maxDate,
  dateLabel = intl.string(t.DATE),
  timeLabel = intl.string(t.TIME),
  intervalInMinutes,
  includeSeconds,
  autoFocus,
  error,
  required = true,
  disabled = false,
  gap = 16,
}: DateTimeFieldsProps) => {
  const moment = useMemo(() => toMoment(value), [value]);

  return (
    <div className={styles.fields} data-gap={gap}>
      <DateInput
        label={dateLabel}
        required={required}
        disabled={disabled}
        value={moment}
        minDate={minDate && toMoment(minDate)}
        maxDate={maxDate && toMoment(maxDate)}
        onChange={(day) => onChange(day.toDate())}
      />

      <TimeInput
        label={timeLabel}
        required={required}
        disabled={disabled}
        autoFocus={autoFocus}
        value={moment}
        intervalInMinutes={intervalInMinutes}
        includeSeconds={includeSeconds}
        errorMessage={error}
        onChange={(time) => onChange(time.toDate())}
      />
    </div>
  );
};
