import { useRef } from 'react';
import { ArrowsUpDownIcon, Clickable, Menu, MenuGroup, MenuRadioItem, Popout, Text } from 'discord-mana';
import styles from './GroupSortButton.module.css';

export type SortOrder = 'newest' | 'oldest';

const LABELS: Record<SortOrder, string> = { newest: 'Newest', oldest: 'Oldest' };
const ORDERS: SortOrder[] = ['newest', 'oldest'];

interface GroupSortButtonProps {
  order: SortOrder;
  onChange: (order: SortOrder) => void;
}

export const GroupSortButton = ({ order, onChange }: GroupSortButtonProps) => {
  const ref = useRef<HTMLDivElement>(null);

  return (
    <Popout
      targetElementRef={ref}
      position="bottom"
      align="left"
      renderPopout={({ closePopout }) => (
        <Menu navId="group-sort" aria-label="Sort Group DMs" hideScroller onClose={closePopout} onSelect={closePopout}>
          <MenuGroup>
            {ORDERS.map((option) => (
              <MenuRadioItem
                key={option}
                id={option}
                group="group-sort"
                label={LABELS[option]}
                checked={option === order}
                action={() => onChange(option)}
              />
            ))}
          </MenuGroup>
        </Menu>
      )}
    >
      {({ onClick }, { isShown }) => (
        <Clickable
          innerRef={ref}
          className={styles.button}
          aria-label="Sort Group DMs"
          aria-expanded={isShown}
          onClick={onClick}
        >
          <Text variant="body-sm/medium" color="currentColor">
            Sort
          </Text>

          <ArrowsUpDownIcon size="xxs" color="currentColor" />
        </Clickable>
      )}
    </Popout>
  );
};
