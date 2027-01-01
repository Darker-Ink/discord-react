import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import {
  Modal,
  RadioGroup,
  Stack,
  Text,
  formatDate,
  parseTimestamp,
  timestampMarkdown,
  type ModalRenderProps,
  type TimestampFormat,
} from 'discord-mana';
import { DateTimeFields } from '@/shared/components/DateTimeFields';

const FORMATS: TimestampFormat[] = ['F', 'f', 'D', 'S', 's', 'd', 'T', 't', 'R'];

const toUnix = (date: Date) => String(Math.floor(date.getTime() / 1000));

/** "Central European Time" */
const getTimeZoneName = (date: Date) => {
  const formatter = new Intl.DateTimeFormat(intl.currentLocale, { timeZoneName: 'longGeneric' });
  const name = formatter.formatToParts(date).find(({ type }) => type === 'timeZoneName');

  return name?.value ?? formatter.resolvedOptions().timeZone;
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
      title={value ? intl.string(t.TIMESTAMP_EDITOR_TITLE) : intl.string(t.TIMESTAMP_EDITOR_INSERT_TITLE)}
      actions={[
        { text: intl.string(t.CANCEL), variant: 'secondary', onClick: props.onClose },
        { text: intl.string(t.SAVE), variant: 'primary', autoFocus: false, onClick: save },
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
            {intl.format(t.TIMESTAMP_EDITOR_TIMEZONE, { zone: getTimeZoneName(date), offset: formatDate(date, 'Z') })}
          </Text>
        </Stack>

        <RadioGroup
          label={intl.string(t.TIMESTAMP_EDITOR_FORMAT_LABEL)}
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
