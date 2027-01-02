import { intl } from '@discord/i18n';
import {
  ChevronSmallDownIcon,
  ChevronSmallUpIcon,
  CircleCheckIcon,
  Clickable,
  Menu,
  MenuGroup,
  MenuItem,
  Popout,
  Text,
  tokens,
} from 'discord-mana';
import { useRef } from 'react';
import styles from './CountMenuButton.module.css';

export interface CountedItem {
  id: string;
  name: string;
  count: number;
}

export interface CountMenuButtonProps {
  items: CountedItem[];
  selectedId: string;
  label: string;
  onSelect: (id: string) => void;
}

/** Chooses one of a few things, with how many results each of them has. */
export const CountMenuButton = ({ items, selectedId, label, onSelect }: CountMenuButtonProps) => {
  const ref = useRef<HTMLDivElement>(null);

  return (
    <Popout
      targetElementRef={ref}
      position="bottom"
      align="left"
      renderPopout={({ closePopout }) => (
        <Menu
          navId="global-discovery-search-filter-options"
          aria-label={label}
          className={styles.menu}
          hideScroller
          onClose={closePopout}
          onSelect={closePopout}
        >
          <MenuGroup>
            {items.map(({ id, name, count }) => (
              <MenuItem
                key={id}
                id={id}
                label={name}
                subtext={intl.data.formatNumber(count)}
                leadingAccessory={id === selectedId ? { type: 'icon', icon: CircleCheckIcon } : undefined}
                action={() => onSelect(id)}
              />
            ))}
          </MenuGroup>
        </Menu>
      )}
    >
      {(props, { isShown }) => {
        const Chevron = isShown ? ChevronSmallUpIcon : ChevronSmallDownIcon;

        return (
          <Clickable {...props} innerRef={ref} className={styles.button}>
            <Text variant="body-sm/medium" color="interactive-text-default">
              {items.find(({ id }) => id === selectedId)?.name}
            </Text>

            <Chevron size="xs" color={tokens.colors.INTERACTIVE_TEXT_DEFAULT} />
          </Clickable>
        );
      }}
    </Popout>
  );
};
