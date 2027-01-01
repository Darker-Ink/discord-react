import { intl, t } from '@discord/i18n';
import { ChevronSmallDownIcon, Clickable, Menu, MenuGroup, MenuRadioItem, Popout, Text, tokens } from 'discord-mana';
import { useRef } from 'react';
import { SERVER_ORDERS, type ServerOrder } from '@/features/settings/pages/activity-privacy/lib/sortServers';
import styles from './ServerOrderMenu.module.css';

interface ServerOrderMenuProps {
  order: ServerOrder;
  onChange: (order: ServerOrder) => void;
}

const ORDERS = Object.keys(SERVER_ORDERS) as ServerOrder[];

export const ServerOrderMenu = ({ order, onChange }: ServerOrderMenuProps) => {
  const buttonRef = useRef<HTMLDivElement>(null);

  return (
    <Popout
      targetElementRef={buttonRef}
      position="bottom"
      align="left"
      renderPopout={({ closePopout }) => (
        <Menu
          navId="guild-sort-order-menu"
          aria-label={intl.string(t.SORT_BY)}
          onClose={closePopout}
          onSelect={closePopout}
        >
          <MenuGroup>
            {ORDERS.map((option) => (
              <MenuRadioItem
                key={option}
                id={option}
                group="sort-order"
                label={intl.string(SERVER_ORDERS[option])}
                checked={option === order}
                action={() => onChange(option)}
              />
            ))}
          </MenuGroup>
        </Menu>
      )}
    >
      {(props) => (
        <Clickable {...props} ref={buttonRef} className={styles.button}>
          <Text variant="body-sm/medium" color="text-subtle">
            {intl.string(SERVER_ORDERS[order])}
          </Text>

          <ChevronSmallDownIcon size="xs" color={tokens.colors.TEXT_SUBTLE} />
        </Clickable>
      )}
    </Popout>
  );
};
