import { intl, t } from '@discord/i18n';
import { Button, Clickable, DateInput, PlusMediumIcon, Select, Stack, Text, toMoment, TrashIcon } from 'discord-mana';
import { useDateRelationOptions } from '@/features/message-modals/lib/searchFilterOptions';
import { FIRST_DATE, MAX_DATES, type DateFilter, type DateRelation } from '@/features/message-modals/lib/searchFilters';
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
      label={intl.string(t.SEARCH_FILTERS_MODAL_DATE_FILTER_SELECT_LABEL)}
      selectionMode="single"
      options={useDateRelationOptions()}
      value={filter.relation}
      onSelectionChange={(relation) => onChange({ relation: relation as DateRelation })}
    />

    <DateInput
      hideLabel
      label={intl.string(t.SEARCH_FILTERS_MODAL_DATE_FILTER_LABEL)}
      minDate={toMoment(FIRST_DATE)}
      maxDate={toMoment(new Date())}
      value={toMoment(filter.date)}
      onChange={(day) => onChange({ date: day.toDate() })}
    />

    <Clickable
      className={styles.remove}
      aria-label={intl.formatToPlainString(t.SEARCH_FILTERS_MODAL_DATE_FILTER_REMOVE_FILTER_A11Y, {
        filterNumber: number,
      })}
      onClick={onRemove}
    >
      <TrashIcon size="md" color="currentColor" />
    </Clickable>
  </div>
);

interface DateFilterFieldsProps {
  dates: DateFilter[];
  onChange: (dates: DateFilter[]) => void;
  onAdd: () => void;
}

export const DateFilterFields = ({ dates, onChange, onAdd }: DateFilterFieldsProps) => (
  <div>
    <div className={styles.label}>
      <Text variant="body-md/medium" color="text-strong">
        {intl.string(t.SEARCH_FILTERS_MODAL_DATE_FILTER_LABEL)}
      </Text>

      <Text variant="body-sm/normal" color="text-subtle">
        {intl.string(t.SEARCH_FILTERS_MODAL_DATE_FILTER_SUBLABEL)}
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
          text={intl.string(t.SEARCH_FILTERS_MODAL_DATE_FILTER_ADD_FILTER)}
          onClick={onAdd}
        />
      )}
    </Stack>
  </div>
);
