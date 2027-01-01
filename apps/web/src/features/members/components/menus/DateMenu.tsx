import type { MemberDateRange } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  CalendarPicker,
  ChevronSmallLeftIcon,
  Menu,
  MenuGroup,
  MenuItem,
  MenuRadioItem,
  MenuSeparator,
  Text,
  toMoment,
} from 'discord-mana';
import { useState } from 'react';
import { DATE_CHOICES, formatDay } from '@/features/members/lib/dateOptions';
import { FIRST_DATE } from '@/features/message-modals/lib/searchFilters';
import { CustomRangeItem } from './CustomRangeItem';
import styles from './DateMenu.module.css';

interface DateMenuProps {
  id: string;
  range: MemberDateRange;
  onChange: (range: MemberDateRange) => void;
  onClose: () => void;
}

/** When something has to have happened: in the last days, or between two that the user picks. */
export const DateMenu = ({ id, range, onChange, onClose }: DateMenuProps) => {
  const [isPicking, setIsPicking] = useState(false);
  const [today] = useState(() => toMoment(new Date()));
  const { option, after, before } = range;
  const isCustom = option === 'custom';

  const startPicking = () => {
    setIsPicking(true);
    onChange({ option: 'custom', after: isCustom ? after : null, before: isCustom ? before : null });
  };

  const stopPicking = () => {
    setIsPicking(false);

    if (after === null && before === null) {
      onChange({ option: 'all', after: null, before: null });
    }
  };

  const renderCalendar = (side: 'after' | 'before') => {
    const value = isCustom ? range[side] : null;

    return (
      <MenuItem
        id={`${side}-date-menu-item`}
        label={intl.string(side === 'after' ? t.MEMBER_SAFETY_DATE_OPTION_AFTER : t.MEMBER_SAFETY_DATE_OPTION_BEFORE)}
        subtext={formatDay(value)}
        subMenuClassName={styles.calendarMenu}
      >
        <MenuItem
          id={`${side}-date-picker`}
          render={() => (
            <CalendarPicker
              className={styles.calendar}
              value={value === null ? today : toMoment(new Date(value))}
              minDate={toMoment(side === 'before' && isCustom && after !== null ? new Date(after) : FIRST_DATE)}
              maxDate={today}
              onSelect={(day) => onChange({ ...range, option: 'custom', [side]: day.valueOf() })}
            />
          )}
        />
      </MenuItem>
    );
  };

  return (
    <Menu
      navId={`member-safety-guild-member-${id}-menu`}
      aria-label={intl.string(t.MEMBER_SAFETY_TABLE_FLAGS_POPOUT_TITLE)}
      onClose={onClose}
      onSelect={undefined}
    >
      {isPicking ? (
        <MenuGroup>
          <MenuItem
            id="back"
            dontCloseOnAction
            action={stopPicking}
            render={() => (
              <span className={styles.back}>
                <ChevronSmallLeftIcon size="custom" width={16} height={16} color="currentColor" />

                <Text variant="body-sm/medium" color="text-strong">
                  {intl.string(t.MEMBER_SAFETY_DATE_OPTION_LABEL_CUSTOM)}
                </Text>
              </span>
            )}
          />

          {renderCalendar('after')}
          {renderCalendar('before')}
        </MenuGroup>
      ) : (
        <MenuGroup>
          {DATE_CHOICES.map((choice) => (
            <MenuRadioItem
              key={choice.option}
              id={`guild-member-${id}-option-${choice.option}`}
              group={`member-safety-guild-member-${id}-menu`}
              label={intl.string(choice.label)}
              checked={choice.option === option}
              action={() => onChange({ option: choice.option, after: choice.getStart?.() ?? null, before: null })}
            />
          ))}

          <MenuSeparator />

          <MenuItem
            id={`guild-member-${id}-custom-option`}
            dontCloseOnAction
            action={startPicking}
            render={({ isFocused }) => <CustomRangeItem range={range} isFocused={isFocused} />}
          />
        </MenuGroup>
      )}
    </Menu>
  );
};
