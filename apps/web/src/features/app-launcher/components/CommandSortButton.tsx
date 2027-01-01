import { intl, t } from '@discord/i18n';
import { ArrowsUpDownIcon, Button, Menu, MenuGroup, MenuRadioItem, Popout } from 'discord-mana';
import { useRef } from 'react';
import styles from './CommandSortButton.module.css';

export type CommandOrder = 'popular' | 'alphabetical';

interface SortButtonProps {
  order: CommandOrder;
  onChange: (order: CommandOrder) => void;
}

const ORDERS = [
  ['popular', t.APP_LAUNCHER_COMMAND_LIST_SORT_OPTION_POPULAR],
  ['alphabetical', t.APP_LAUNCHER_COMMAND_LIST_SORT_OPTION_ALPHABETICAL],
] as const;

export const CommandSortButton = ({ order, onChange }: SortButtonProps) => {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const header = intl.string(t.APP_LAUNCHER_COMMAND_LIST_SORT_HEADER);

  const renderMenu = (onClose: () => void) => (
    <div className={styles.menu}>
      <Menu
        navId="command-list-sort"
        aria-label={intl.string(t.APP_LAUNCHER_COMMAND_LIST_SORT_A11Y_LABEL)}
        hideScroller
        onClose={onClose}
        onSelect={onClose}
      >
        <MenuGroup label={header}>
          {ORDERS.map(([name, message]) => (
            <MenuRadioItem
              key={name}
              id={`sort-by-${name}`}
              group="sort-by"
              label={intl.string(message)}
              checked={order === name}
              action={() => onChange(name)}
            />
          ))}
        </MenuGroup>
      </Menu>
    </div>
  );

  return (
    <Popout
      targetElementRef={buttonRef}
      position="bottom"
      align="left"
      renderPopout={({ closePopout }) => renderMenu(closePopout)}
    >
      {(props) => (
        <Button
          {...props}
          buttonRef={buttonRef}
          size="sm"
          variant="secondary"
          aria-label={header}
          icon={ArrowsUpDownIcon}
          text={intl.string(ORDERS.find(([name]) => name === order)![1])}
        />
      )}
    </Popout>
  );
};
