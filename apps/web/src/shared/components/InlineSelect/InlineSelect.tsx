import { clsx } from 'clsx';
import { ChevronSmallDownIcon, ChevronSmallUpIcon, Clickable, InputField, Popout, Text } from 'discord-mana';
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { InlineSelectList } from './InlineSelectList';
import styles from './InlineSelect.module.css';

export interface InlineSelectOption<Value extends string | number> {
  value: Value;
  label: ReactNode;

  /** When it looks different while it's the chosen one. */
  chosenLabel?: ReactNode;

  disabled?: boolean;
}

interface InlineSelectProps<Value extends string | number> {
  options: InlineSelectOption<Value>[];
  value: Value;
  onChange: (value: Value) => void;
  disabled?: boolean;

  /** Puts it in a box like other fields. */
  isFilled?: boolean;

  className?: string;
  'aria-label': string;
}

/** A select whose options can look like anything. Without a box it's for in a list of other things. */
export const InlineSelect = <Value extends string | number>({
  options,
  value,
  onChange,
  disabled = false,
  isFilled = false,
  className,
  'aria-label': ariaLabel,
}: InlineSelectProps<Value>) => {
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const valueId = useId();
  const [isOpen, setOpen] = useState(false);
  const selected = options.find((option) => option.value === value);

  const select = (next: Value) => {
    onChange(next);
    setOpen(false);
    ref.current?.focus();
  };

  const openWithKey = (event: KeyboardEvent) => {
    if (event.key === 'ArrowDown') {
      setOpen(true);
    }
  };

  return (
    <Popout
      targetElementRef={ref}
      position="bottom"
      spacing={0}
      animation={Popout.Animation.NONE}
      shouldShow={isOpen && !disabled}
      onRequestOpen={() => setOpen(true)}
      onRequestClose={() => setOpen(false)}
      renderPopout={({ position }) => (
        <InlineSelectList
          options={options}
          value={value}
          onSelect={select}
          onClose={() => setOpen(false)}
          triggerRef={ref}
          isAbove={position === 'top'}
          aria-label={ariaLabel}
        />
      )}
    >
      {({ onClick, onKeyDown, ...props }, { isShown }) => {
        const Chevron = isShown ? ChevronSmallUpIcon : ChevronSmallDownIcon;

        return (
          <InputField
            {...props}
            as={Clickable}
            {...{ innerRef: ref }}
            role="button"
            aria-haspopup="listbox"
            id={id}
            aria-label={ariaLabel}
            aria-labelledby={`${id} ${valueId}`}
            aria-disabled={disabled}
            disabled={disabled}
            containerClassName={className}
            className={clsx(styles.select, !isFilled && styles.plain)}
            onClick={
              disabled
                ? undefined
                : (event) => {
                    onClick(event);
                    setOpen(!isOpen);
                  }
            }
            onKeyDown={(event) => {
              openWithKey(event);
              onKeyDown(event);
            }}
          >
            <Text variant="body-md/medium" id={valueId} className={styles.value}>
              {selected?.chosenLabel ?? selected?.label}
            </Text>

            <Chevron size="sm" color="currentColor" />
          </InputField>
        );
      }}
    </Popout>
  );
};
