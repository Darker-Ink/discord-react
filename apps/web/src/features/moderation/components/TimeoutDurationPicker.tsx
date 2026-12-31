import { useId } from 'react';
import { FocusRing, Heading, Stack, Text } from 'discord-mana';
import { TIMEOUT_DURATIONS } from '@/features/moderation/lib/timeoutDurations';
import styles from './TimeoutDurationPicker.module.css';

interface TimeoutDurationPickerProps {
  /** In seconds. */
  value: number;

  onChange: (seconds: number) => void;
}

export const TimeoutDurationPicker = ({ value, onChange }: TimeoutDurationPickerProps) => {
  const labelId = useId();

  return (
    <Stack gap={8}>
      <Heading id={labelId} variant="body-md/medium" color="text-strong">
        Duration
      </Heading>

      <div role="group" aria-labelledby={labelId} className={styles.options}>
        {TIMEOUT_DURATIONS.map((duration) => {
          const isSelected = duration.value === value;

          return (
            <FocusRing key={duration.value}>
              <button
                type="button"
                className={styles.option}
                aria-pressed={isSelected}
                onClick={() => onChange(duration.value)}
              >
                <Text variant="body-sm/semibold" color={isSelected ? 'white' : 'text-default'}>
                  {duration.label}
                </Text>
              </button>
            </FocusRing>
          );
        })}
      </div>
    </Stack>
  );
};
