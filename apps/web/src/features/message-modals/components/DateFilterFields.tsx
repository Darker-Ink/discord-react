import {
  Button,
  DatePicker,
  IconButton,
  PlusMediumIcon,
  Select,
  Stack,
  Text,
  toDateValue,
  TrashIcon,
  withDateValue,
} from 'discord-mana';
import { DATE_RELATION_OPTIONS } from '@/features/message-modals/lib/searchFilterOptions';
import {
  createDateFilter,
  FIRST_DATE,
  MAX_DATES,
  type DateFilter,
  type DateRelation,
} from '@/features/message-modals/lib/searchFilters';
import styles from './DateFilterFields.module.css';

interface DateFilterRowProps {
  filter: DateFilter;

  /** Counted from 1. */
  number: number;

  onChange: (changes: Partial<DateFilter>) => void;
  onRemove: () => void;
}

const DateFilterRow = ({ filter, number, onChange, onRemove }: DateFilterRowProps) => (
  <div className={styles.row}>
    <Select
      fullWidth
      hideLabel
      label="Change date filter type"
      selectionMode="single"
      options={DATE_RELATION_OPTIONS}
      value={filter.relation}
      onSelectionChange={(relation) => onChange({ relation: relation as DateRelation })}
    />

    <DatePicker
      fullWidth
      hideLabel
      label="Date"
      minValue={toDateValue(FIRST_DATE)}
      maxValue={toDateValue(new Date())}
      value={filter.date && toDateValue(filter.date)}
      onChange={(day) => onChange({ date: day && withDateValue(new Date(), day) })}
    />

    <IconButton variant="icon-only" icon={TrashIcon} aria-label={`Remove date filter ${number}`} onClick={onRemove} />
  </div>
);

interface DateFilterFieldsProps {
  dates: DateFilter[];
  onChange: (dates: DateFilter[]) => void;
}

export const DateFilterFields = ({ dates, onChange }: DateFilterFieldsProps) => (
  <div>
    <div className={styles.label}>
      <Text variant="body-md/medium" color="text-strong">
        Date
      </Text>

      <Text variant="body-sm/normal" color="text-subtle">
        When the message was sent
      </Text>
    </div>

    <Stack gap={12}>
      {dates.map((filter, index) => (
        <DateFilterRow
          key={filter.id}
          filter={filter}
          number={index + 1}
          onChange={(changes) => onChange(dates.with(index, { ...filter, ...changes }))}
          onRemove={() => onChange(dates.filter(({ id }) => id !== filter.id))}
        />
      ))}

      {dates.length < MAX_DATES && (
        <Button
          fullWidth
          variant="secondary"
          icon={PlusMediumIcon}
          text="Add date"
          onClick={() => onChange([...dates, createDateFilter()])}
        />
      )}
    </Stack>
  </div>
);
