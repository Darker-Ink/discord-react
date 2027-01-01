import { useId, useRef } from 'react';
import type { Moment } from 'moment';
import { CalendarIcon } from '@discord-mana/icons';
import { CalendarPicker } from '../CalendarPicker';
import { Clickable } from '../Clickable';
import { Dialog } from '../Dialog';
import { Field, splitFieldProps, type FieldOwnProps } from '../Field';
import { InputField } from '../InputField';
import { Popout } from '../Popout';
import { Text } from '../Text';
import styles from './DateInput.module.css';

export interface DateInputProps extends FieldOwnProps {
  value: Moment;

  /** Gets the picked day with the time of `value`. */
  onChange: (value: Moment) => void;

  minDate?: Moment;
  maxDate?: Moment;

  /** How moment.js writes the date. */
  dateFormat?: string;
}

/** Shows a date, and a calendar to pick another one when it's pressed. For typing a date there's `DatePicker`. */
export const DateInput = ({ value, onChange, minDate, maxDate, dateFormat = 'll', ...props }: DateInputProps) => {
  const { fieldProps } = splitFieldProps(props);
  const { disabled = false, required } = fieldProps;

  const fieldRef = useRef<HTMLElement>(null);
  const textId = useId();
  const dialogId = useId();

  return (
    <Popout
      targetElementRef={fieldRef}
      position="bottom"
      renderPopout={({ closePopout }) => (
        <Dialog id={dialogId} returnRef={fieldRef}>
          <CalendarPicker
            value={value}
            minDate={minDate}
            maxDate={maxDate}
            className={styles.calendar}
            onSelect={(day) => {
              onChange(day);
              closePopout();
            }}
          />
        </Dialog>
      )}
    >
      {({ onClick, onKeyDown, 'aria-controls': controls, 'aria-expanded': isExpanded, ...triggerProps }) => (
        <Field {...fieldProps}>
          {(field) => (
            <InputField
              as={Clickable}
              {...triggerProps}
              ref={fieldRef}
              id={field.controlId}
              role="combobox"
              aria-haspopup="dialog"
              aria-controls={controls && dialogId}
              aria-expanded={isExpanded}
              aria-labelledby={[field.labelId, textId].filter(Boolean).join(' ')}
              aria-describedby={field.describedById}
              aria-errormessage={field.errorMessageId}
              aria-invalid={field.errorMessageId != null}
              aria-required={required}
              aria-disabled={disabled}
              disabled={disabled}
              className={styles.field}
              onClick={disabled ? undefined : onClick}
              onKeyDown={(event) => {
                onKeyDown(event);

                if (event.key === 'ArrowDown' && !disabled && !isExpanded) {
                  event.preventDefault();
                  onClick(event);
                }
              }}
            >
              <Text id={textId} variant="body-md/normal">
                {value.format(dateFormat)}
              </Text>

              <CalendarIcon size="sm" />
            </InputField>
          )}
        </Field>
      )}
    </Popout>
  );
};

DateInput.displayName = 'DateInput';
