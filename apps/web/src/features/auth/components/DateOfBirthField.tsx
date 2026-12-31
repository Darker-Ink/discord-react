import { Field, Select } from 'discord-mana';
import { useState } from 'react';
import { DATE_OPTIONS, DATE_ORDER, formatDate, isComplete, type DateOfBirth } from '@/features/auth/lib/dateOfBirth';
import styles from './DateOfBirthField.module.css';

const LABELS = { year: 'Year', month: 'Month', day: 'Day' };

interface DateOfBirthFieldProps {
  value: DateOfBirth;
  error?: string;
  onChange: (value: DateOfBirth) => void;
}

export const DateOfBirthField = ({ value, error, onChange }: DateOfBirthFieldProps) => {
  // Moves on to the next part after every choice.
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);

  const isInvalid = isComplete(value) && formatDate(value) === null;

  return (
    <Field
      label="Date of Birth"
      role="group"
      errorMessage={isInvalid ? 'Please enter a valid date of birth' : error}
      required
    >
      <div className={styles.parts}>
        {DATE_ORDER.map((part, index) => (
          <div className={styles[part]} key={part}>
            <Select
              selectionMode="single"
              label={LABELS[part]}
              hideLabel
              placeholder={LABELS[part]}
              options={DATE_OPTIONS[part]}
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
