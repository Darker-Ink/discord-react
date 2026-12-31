import { DatePicker, TimeInput, toDateValue, toMoment, withDateValue } from 'discord-mana';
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

  /** Shown under the time. */
  error?: string;

  required?: boolean;
  disabled?: boolean;
}

/** A date and a time next to each other. */
export const DateTimeFields = ({
  value,
  onChange,
  minDate,
  maxDate,
  dateLabel = 'Date',
  timeLabel = 'Time',
  intervalInMinutes,
  error,
  required = true,
  disabled = false,
}: DateTimeFieldsProps) => (
  <div className={styles.fields}>
    <DatePicker
      fullWidth
      label={dateLabel}
      required={required}
      disabled={disabled}
      value={toDateValue(value)}
      minValue={minDate && toDateValue(minDate)}
      maxValue={maxDate && toDateValue(maxDate)}
      onChange={(day) => {
        // Half typed dates come as null.
        if (day) {
          onChange(withDateValue(value, day));
        }
      }}
    />

    <TimeInput
      label={timeLabel}
      required={required}
      disabled={disabled}
      value={toMoment(value)}
      intervalInMinutes={intervalInMinutes}
      errorMessage={error}
      onChange={(time) => onChange(time.toDate())}
    />
  </div>
);
