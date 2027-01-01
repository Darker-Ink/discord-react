import { Clickable, Field } from 'discord-mana';
import { useRef, type KeyboardEvent, type ReactNode } from 'react';
import styles from './CardRadioGroup.module.css';
import { RadioDot } from './RadioDot';

export interface CardRadioOption<Value> {
  value: Value;
  content: ReactNode;
}

interface CardRadioGroupProps<Value> {
  label: string;
  options: CardRadioOption<Value>[];
  value: Value;
  onChange: (value: Value) => void;
}

/** Discord's older radio buttons, where each option is a card. The arrow keys move between them without choosing. */
export const CardRadioGroup = <Value extends string | number>({
  label,
  options,
  value,
  onChange,
}: CardRadioGroupProps<Value>) => {
  const groupRef = useRef<HTMLDivElement>(null);

  const moveFocus = (event: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];

    if (!step) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    const radios = [...(groupRef.current?.querySelectorAll<HTMLElement>('[role="radio"]') ?? [])];
    const current = radios.indexOf(document.activeElement as HTMLElement);

    radios.at((current + step) % radios.length)?.focus();
  };

  return (
    <Field label={label}>
      <div ref={groupRef} role="radiogroup" aria-orientation="vertical" onKeyDown={moveFocus}>
        {options.map((option) => {
          const isChecked = option.value === value;

          return (
            <Clickable
              key={option.value}
              role="radio"
              aria-checked={isChecked}
              tabIndex={isChecked ? 0 : -1}
              className={styles.option}
              onClick={() => onChange(option.value)}
            >
              <RadioDot isChecked={isChecked} />
              {option.content}
            </Clickable>
          );
        })}
      </div>
    </Field>
  );
};
