import { CalendarPicker, toMoment } from 'discord-mana';
import clsx from 'clsx';
import { useState } from 'react';
import { FIRST_DATE } from '@/features/message-modals/lib/searchFilters';
import styles from './SearchPopout.module.css';

interface SearchCalendarProps {
  id: string;

  /** Gets a day like `2026-12-31`. */
  onSelect: (day: string) => void;
}

/** The day to put behind `before:`, `during:` and `after:`. */
export const SearchCalendar = ({ id, onSelect }: SearchCalendarProps) => {
  const [today] = useState(() => toMoment(new Date()));

  return (
    <div
      id={id}
      role="listbox"
      tabIndex={-1}
      className={clsx(styles.popout, styles.withCalendar)}
      onMouseDown={(event) => event.preventDefault()}
    >
      <CalendarPicker
        className={styles.calendar}
        value={today}
        minDate={toMoment(FIRST_DATE)}
        maxDate={today}
        onSelect={(day) => onSelect(day.format('YYYY-MM-DD'))}
      />
    </div>
  );
};
