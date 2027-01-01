import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import clsx from 'clsx';
import moment, { type Moment } from 'moment';
import { useManaContext } from '../ManaContext';
import styles from './CalendarPicker.module.css';

const DAYS_PER_WEEK = 7;

/** Always six, so the height stays the same. */
const WEEKS = 6;

const range = (length: number) => Array.from({ length }, (_, index) => index);

/** Where a key moves the focused day to. */
const KEY_MOVES: Record<string, (day: Moment, hasShift: boolean) => Moment> = {
  ArrowLeft: (day) => day.subtract(1, 'day'),
  ArrowRight: (day) => day.add(1, 'day'),
  ArrowUp: (day) => day.subtract(1, 'week'),
  ArrowDown: (day) => day.add(1, 'week'),
  Home: (day) => day.startOf('week'),
  End: (day) => day.endOf('week'),
  PageUp: (day, hasShift) => day.subtract(1, hasShift ? 'year' : 'month'),
  PageDown: (day, hasShift) => day.add(1, hasShift ? 'year' : 'month'),
};

export interface CalendarPickerProps {
  value: Moment;

  /** Gets the picked day with the time of `value`. */
  onSelect: (value: Moment) => void;

  /** Days outside of these can't be picked. */
  minDate?: Moment;

  maxDate?: Moment;
  className?: string;
}

/** A month with a box per day, the calendar behind `DateInput`. */
export const CalendarPicker = ({ value, onSelect, minDate, maxDate, className }: CalendarPickerProps) => {
  const { i18n } = useManaContext();
  const titleId = useId();

  const [month, setMonth] = useState(() => value.clone().startOf('month'));
  const [focusedDay, setFocusedDay] = useState(value);

  const gridRef = useRef<HTMLDivElement>(null);
  const isMovingWithKeys = useRef(false);

  const firstDay = month.clone().startOf('week');
  const isReachable = focusedDay.isSame(month, 'month');

  const isDisabled = (day: Moment) => {
    return Boolean((minDate && day.isBefore(minDate, 'day')) || (maxDate && day.isAfter(maxDate, 'day')));
  };

  useEffect(() => {
    if (isMovingWithKeys.current) {
      isMovingWithKeys.current = false;
      gridRef.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
    }
  }, [focusedDay]);

  const select = (day: Moment) => {
    if (!isDisabled(day)) {
      onSelect(value.clone().set({ year: day.year(), month: day.month(), date: day.date() }));
    }
  };

  const handleKeyDown = (event: KeyboardEvent, day: Moment) => {
    const move = KEY_MOVES[event.key];

    if (!move) {
      return;
    }

    event.preventDefault();

    const next = move(day.clone(), event.shiftKey);

    isMovingWithKeys.current = true;
    setFocusedDay(next);
    setMonth(next.clone().startOf('month'));
  };

  const renderDay = (day: Moment) => {
    const isOutside = !day.isSame(month, 'month');
    const isSelected = day.isSame(value, 'day');

    // Without the focused day in this month, the first of the month takes its place.
    const isTabStop = !isOutside && (isReachable ? day.isSame(focusedDay, 'day') : day.date() === 1);

    return (
      <button
        key={day.format('YYYY-MM-DD')}
        type="button"
        role="gridcell"
        aria-label={day.format('dddd, LL')}
        aria-selected={isSelected}
        aria-disabled={isDisabled(day)}
        tabIndex={isTabStop ? 0 : -1}
        className={clsx(styles.day, {
          [styles.outside]: isOutside,
          [styles.disabled]: isDisabled(day),
          [styles.selected]: isSelected,
          [styles.keyboardSelected]: isTabStop && isReachable && !isSelected,
          [styles.today]: day.isSame(moment(), 'day'),
        })}
        onClick={() => select(day)}
        onKeyDown={(event) => handleKeyDown(event, day)}
      >
        {day.format('D')}
      </button>
    );
  };

  const hasPrevious = !minDate || minDate.isBefore(month, 'month');
  const hasNext = !maxDate || maxDate.isAfter(month, 'month');

  return (
    <div data-mana-component="calendar-picker" className={clsx(styles.calendar, className)}>
      {hasPrevious && (
        <button
          type="button"
          aria-label={i18n.CALENDAR_PREVIOUS_MONTH_LABEL}
          className={clsx(styles.navigation, styles.previous)}
          onClick={() => setMonth(month.clone().subtract(1, 'month'))}
        />
      )}

      {hasNext && (
        <button
          type="button"
          aria-label={i18n.CALENDAR_NEXT_MONTH_LABEL}
          className={clsx(styles.navigation, styles.next)}
          onClick={() => setMonth(month.clone().add(1, 'month'))}
        />
      )}

      <div id={titleId} aria-live="polite" className={styles.title}>
        {month.format('MMMM YYYY')}
      </div>

      <div ref={gridRef} role="grid" aria-labelledby={titleId}>
        <div role="row" className={styles.weekdays}>
          {moment.weekdaysMin(true).map((weekday, index) => (
            <div key={weekday} role="columnheader" aria-label={moment.weekdays(true)[index]} className={styles.weekday}>
              {weekday}
            </div>
          ))}
        </div>

        <div role="rowgroup">
          {range(WEEKS).map((week) => (
            <div key={week} role="row" className={styles.week}>
              {range(DAYS_PER_WEEK).map((day) => renderDay(firstDay.clone().add(week * DAYS_PER_WEEK + day, 'days')))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

CalendarPicker.displayName = 'CalendarPicker';
