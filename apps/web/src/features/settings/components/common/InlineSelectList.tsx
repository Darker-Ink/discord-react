import { clsx } from 'clsx';
import {
  CircleCheckIcon,
  Clickable,
  ListNavigatorContainer,
  ListNavigatorProvider,
  useFocusLock,
  useListItem,
  useListNavigator,
} from 'discord-mana';
import { useId, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import type { InlineSelectOption } from './InlineSelect';
import styles from './InlineSelectList.module.css';

interface OptionProps<Value extends string | number> {
  option: InlineSelectOption<Value>;
  isSelected: boolean;
  onSelect: (value: Value) => void;
}

const Option = <Value extends string | number>({ option, isSelected, onSelect }: OptionProps<Value>) => {
  const itemProps = useListItem(String(option.value));

  return (
    <Clickable
      {...itemProps}
      role="option"
      aria-selected={isSelected}
      focusProps={{ enabled: false }}
      className={styles.option}
      onClick={() => onSelect(option.value)}
    >
      {option.label}

      {isSelected && (
        <CircleCheckIcon
          size="custom"
          width={20}
          height={20}
          color="currentColor"
          secondaryColor="white"
          className={styles.check}
        />
      )}
    </Clickable>
  );
};

interface InlineSelectListProps<Value extends string | number> {
  options: InlineSelectOption<Value>[];
  value: Value;
  onSelect: (value: Value) => void;
  onClose: () => void;
  triggerRef: RefObject<HTMLElement | null>;

  /** There wasn't enough space under it. */
  isAbove: boolean;

  'aria-label': string;
}

const resolve = () => Promise.resolve();

/** The options of an `InlineSelect`, as wide as it is. */
export const InlineSelectList = <Value extends string | number>({
  options,
  value,
  onSelect,
  onClose,
  triggerRef,
  isAbove,
  'aria-label': ariaLabel,
}: InlineSelectListProps<Value>) => {
  const id = useId().replaceAll('_', '-');
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState<number>();

  const navigator = useListNavigator({
    id,
    isEnabled: true,
    wrap: true,
    scrollToStart: resolve,
    scrollToEnd: resolve,
  });

  useFocusLock(ref, { returnRef: triggerRef });

  useLayoutEffect(() => {
    ref.current?.focus();
    setWidth(triggerRef.current?.offsetWidth);
  }, [triggerRef]);

  return (
    <ListNavigatorProvider navigator={navigator}>
      <ListNavigatorContainer>
        {({ ref: containerRef, onKeyDown, ...containerProps }) => (
          <div
            {...containerProps}
            ref={(element) => {
              ref.current = element;
              containerRef.current = element;
            }}
            role="listbox"
            aria-label={ariaLabel}
            className={clsx(styles.list, isAbove && styles.above)}
            style={{ width }}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                event.stopPropagation();
                event.preventDefault();
                onClose();
              } else {
                onKeyDown(event);
              }
            }}
          >
            {options.map((option) => (
              <Option key={option.value} option={option} isSelected={option.value === value} onSelect={onSelect} />
            ))}
          </div>
        )}
      </ListNavigatorContainer>
    </ListNavigatorProvider>
  );
};
