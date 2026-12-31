import { useRef } from 'react';
import { ChevronSmallDownIcon, Clickable, Menu, MenuGroup, MenuRadioItem, Popout, Text } from 'discord-mana';
import {
  CLEAR_AFTER_OPTIONS,
  describeExpiry,
  describeOption,
  type ClearAfterOption,
} from '@/features/users/lib/clearAfter';
import styles from './ClearAfterMenu.module.css';

interface ClearAfterMenuProps {
  value: ClearAfterOption;
  onChange: (option: ClearAfterOption) => void;
}

export const ClearAfterMenu = ({ value, onChange }: ClearAfterMenuProps) => {
  const ref = useRef<HTMLDivElement>(null);

  return (
    <Popout
      targetElementRef={ref}
      position="top"
      align="left"
      renderPopout={({ closePopout }) => (
        <Menu navId="clear-after" aria-label="Clear after" onClose={closePopout} onSelect={undefined}>
          <MenuGroup label="Clear after">
            {CLEAR_AFTER_OPTIONS.map((option) => (
              <MenuRadioItem
                key={option.id}
                id={option.id}
                group="clear-after"
                label={describeOption(option)}
                checked={option.id === value.id}
                action={() => onChange(option)}
              />
            ))}
          </MenuGroup>
        </Menu>
      )}
    >
      {(props) => (
        <div ref={ref}>
          <Clickable {...props} className={styles.button} aria-label={`Clear after, ${describeExpiry(value)}`}>
            <Text variant="body-md/medium" color="currentColor">
              {describeExpiry(value)}
            </Text>

            <ChevronSmallDownIcon size="sm" color="currentColor" />
          </Clickable>
        </div>
      )}
    </Popout>
  );
};
