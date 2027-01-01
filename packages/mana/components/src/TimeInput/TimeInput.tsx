import { useMemo, useReducer, useRef, useState, type KeyboardEvent } from 'react';
import { matchSorter } from 'match-sorter';
import moment, { type Moment } from 'moment';
import type { ListboxOption } from '../Listbox';
import { SearchableSelect, type SearchableSelectProps } from '../SearchableSelect';
import { parseTime } from './parseTime';

interface TimeOption extends ListboxOption<Moment> {
  id: string;
  label: string;
  value: Moment;
}

const byTime = (a: TimeOption, b: TimeOption) => a.value.valueOf() - b.value.valueOf();

/** Every step of the day, without the hour that the clocks skip. */
const createTimes = (day: Moment, intervalInMinutes: number) => {
  const times: Moment[] = [];

  for (let minutes = 0; minutes < 24 * 60; minutes += intervalInMinutes) {
    const time = day
      .clone()
      .startOf('day')
      .set({ hour: Math.floor(minutes / 60), minute: minutes % 60 });

    if (time.hour() === Math.floor(minutes / 60)) {
      times.push(time);
    }
  }

  return times;
};

const showAll = (options: TimeOption[]) => options;

export type TimeInputProps = Omit<
  SearchableSelectProps<TimeOption>,
  'selectionMode' | 'options' | 'value' | 'onSelectionChange' | 'disabled' | 'onQueryChange' | 'onKeyDown' | 'onBlur'
> & {
  /** The date and time; picking a time keeps its date. */
  value?: Moment | null;
  onChange: (value: Moment) => void;
  hideValue?: boolean;
  disabled?: boolean;
  /** Minutes between the times in the list. */
  intervalInMinutes?: number;
  /** Shows and keeps the seconds. */
  includeSeconds?: boolean;
};

/** Picks a time of day from a searchable list, or from what the user types. */
export const TimeInput = ({
  value,
  onChange,
  hideValue,
  disabled = false,
  intervalInMinutes = 15,
  includeSeconds = false,
  autoFocus,
  ...props
}: TimeInputProps) => {
  const [query, setQuery] = useState('');

  // Leaving the field happens before the next render, so what was typed is needed right away.
  const typed = useRef('');
  const [resets, reset] = useReducer((count: number) => count + 1, 0);

  const changeQuery = (next: string) => {
    typed.current = next;
    setQuery(next);
  };

  const select = (time: Moment | null | undefined) => {
    if (value != null && time != null) {
      changeQuery('');
      onChange(includeSeconds ? time : time.clone().second(0));
    }
  };

  const commitQuery = () => {
    const time = value && typed.current !== '' ? parseTime(value, typed.current, includeSeconds).preferred : undefined;

    changeQuery('');
    select(time);
  };

  // Enter without a match in the list puts the field back to what it was.
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter' || event.nativeEvent.isComposing || typed.current === '') {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    commitQuery();
    reset();
  };

  const { options, selected, hasTypedTime } = useMemo(() => {
    const day = value ?? moment();
    const labelFormat = includeSeconds ? 'LTS' : 'LT';
    const toOption = (time: Moment): TimeOption => ({
      id: time.toISOString(),
      label: time.format(labelFormat),
      value: time,
    });

    const all = createTimes(day, intervalInMinutes)
      .filter((time) => value == null || !time.isSame(value, 'minute'))
      .map(toOption);

    // A time between two steps gets an option of its own, so it shows.
    if (value != null) {
      all.push(toOption(value));
      all.sort(byTime);
    }

    if (query === '' || value == null) {
      return { options: all, selected: value, hasTypedTime: false };
    }

    const { times, preferred } = parseTime(value, query, includeSeconds);
    const matches = matchSorter(all, query, { keys: ['label'] });

    if (!preferred) {
      return { options: matches, selected: value, hasTypedTime: false };
    }

    const others = matches.filter((option) => {
      return !times.some((time) => option.value.isSame(time, includeSeconds ? 'second' : 'minute'));
    });

    return { options: [...times.map(toOption), ...others], selected: preferred, hasTypedTime: true };
  }, [includeSeconds, intervalInMinutes, query, value]);

  return (
    <SearchableSelect<TimeOption>
      {...props}
      key={resets}
      autoFocus={autoFocus || resets > 0}
      selectionMode="single"
      options={options}
      customMatchSorter={showAll}
      value={hideValue && query === '' ? undefined : selected}
      selectOnBlur={hasTypedTime}
      onSelectionChange={select}
      disabled={disabled}
      onQueryChange={(event) => changeQuery(event.target.value)}
      onKeyDown={(event) => {
        if (options.length === 0) {
          handleKeyDown(event);
        }
      }}
      onBlur={commitQuery}
    />
  );
};

TimeInput.displayName = 'TimeInput';
