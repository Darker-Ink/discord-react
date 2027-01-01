import { intl, t } from '@discord/i18n';
import { Field, Select } from 'discord-mana';
import { useState } from 'react';
import { useDateParts } from '@/features/auth/hooks/useDateParts';
import { formatDate, isComplete, type DateOfBirth } from '@/features/auth/lib/dateOfBirth';
import styles from './DateOfBirthField.module.css';

const LABELS = { year: t.AGE_GATE_DOB_YEAR, month: t.AGE_GATE_DOB_MONTH, day: t.AGE_GATE_DOB_DAY };

interface DateOfBirthFieldProps {
  label?: string;
  value: DateOfBirth;
  error?: string;
  onChange: (value: DateOfBirth) => void;
}

export const DateOfBirthField = ({
  label = intl.string(t.AGE_GATE_DATE_OF_BIRTH),
  value,
  error,
  onChange,
}: DateOfBirthFieldProps) => {
  const { order, options } = useDateParts();

  // Moves on to the next part after every choice.
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);

  const isInvalid = isComplete(value) && formatDate(value) === null;

  return (
    <Field
      label={label}
      role="group"
      errorMessage={isInvalid ? intl.string(t.AGE_GATE_INVALID_BIRTHDAY) : error}
      required
    >
      <div className={styles.parts}>
        {order.map((part, index) => (
          <div className={styles[part]} key={part}>
            <Select
              selectionMode="single"
              label={intl.string(LABELS[part])}
              hideLabel
              placeholder={intl.string(LABELS[part])}
              options={options[part]}
              maxOptionsVisible={6}
              autoFocus={index === focusedIndex}
              value={value[part]}
              fullWidth
              required
              onSelectionChange={(next) => {
                onChange({ ...value, [part]: next ?? null });
                setFocusedIndex(index + 1);
              }}
            />
          </div>
        ))}
      </div>
    </Field>
  );
};
