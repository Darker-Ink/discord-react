import { useState } from 'react';
import {
  Modal,
  RadioGroup,
  Stack,
  Text,
  parseTimestamp,
  timestampMarkdown,
  type ModalRenderProps,
  type TimestampFormat,
} from 'discord-mana';
import { DateTimeFields } from '@/shared/components/DateTimeFields';

const FORMATS: TimestampFormat[] = ['F', 'f', 'D', 'S', 's', 'd', 'T', 't', 'R'];

const toUnix = (date: Date) => String(Math.floor(date.getTime() / 1000));

/** "Central European Time (UTC+01:00)" */
const describeTimeZone = (date: Date) => {
  const getPart = (timeZoneName: 'longGeneric' | 'longOffset') => {
    const parts = new Intl.DateTimeFormat(undefined, { timeZoneName }).formatToParts(date);

    return parts.find(({ type }) => type === 'timeZoneName')?.value ?? '';
  };

  const offset = getPart('longOffset').replace('GMT', '') || '+00:00';

  return `${getPart('longGeneric')} (UTC${offset})`;
};

interface TimestampModalProps extends ModalRenderProps {
  /** The one to change. Without it, a new one is inserted. */
  value?: { date: Date; format?: TimestampFormat };

  /** Gets the text for the message, like `<t:1735689600:R>`. */
  onSave: (markdown: string) => void;
}

export const TimestampModal = ({ value, onSave, ...props }: TimestampModalProps) => {
  const [date, setDate] = useState(() => value?.date ?? new Date());
  const [format, setFormat] = useState<TimestampFormat>(value?.format ?? 'f');

  const save = () => {
    onSave(timestampMarkdown(toUnix(date), format));
    void props.onClose();
  };

  return (
    <Modal
      {...props}
      size="md"
      maxHeight="viewport"
      title={value ? 'Edit timestamp' : 'Insert timestamp'}
      actions={[
        { text: 'Cancel', variant: 'secondary', onClick: props.onClose },
        { text: 'Save', variant: 'primary', autoFocus: false, onClick: save },
      ]}
    >
      <Stack gap={16}>
        <Stack gap={8}>
          <DateTimeFields
            autoFocus
            value={date}
            onChange={setDate}
            intervalInMinutes={30}
            includeSeconds={format === 'S' || format === 'T'}
          />

          <Text variant="body-sm/normal" color="text-muted">
            {describeTimeZone(date)} · Everyone sees this in their own local time
          </Text>
        </Stack>

        <RadioGroup
          label="Format"
          value={format}
          onChange={setFormat}
          options={FORMATS.map((option) => ({
            value: option,
            name: parseTimestamp(toUnix(date), option)?.formatted ?? '',
          }))}
        />
      </Stack>
    </Modal>
  );
};
