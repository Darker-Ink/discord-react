import { intl, t, type PlainMessage } from '@discord/i18n';
import { useRef } from 'react';
import { ArrowsUpDownIcon, Clickable, Menu, MenuGroup, MenuRadioItem, Popout, Text } from 'discord-mana';
import styles from './GroupSortButton.module.css';

export type SortOrder = 'newest' | 'oldest';

const LABELS: Record<SortOrder, PlainMessage> = {
  newest: t.CLEAN_UP_INACTIVE_GDMS_SORT_NEWEST,
  oldest: t.CLEAN_UP_INACTIVE_GDMS_SORT_OLDEST,
};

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
        <div className={styles.menu}>
          <Menu
            navId="group-sort"
            aria-label={intl.string(t.CLEAN_UP_INACTIVE_GDMS_SORT_A11Y_LABEL)}
            hideScroller
            onClose={closePopout}
            onSelect={closePopout}
          >
            <MenuGroup>
              {ORDERS.map((option) => (
                <MenuRadioItem
                  key={option}
                  id={option}
                  group="group-sort"
                  label={intl.string(LABELS[option])}
                  checked={option === order}
                  action={() => {
                    onChange(option);
                    closePopout();
                  }}
                />
              ))}
            </MenuGroup>
          </Menu>
        </div>
      )}
    >
      {({ onClick }, { isShown }) => (
        <Clickable
          innerRef={ref}
          className={styles.button}
          aria-label={intl.string(t.CLEAN_UP_INACTIVE_GDMS_SORT_A11Y_LABEL)}
          aria-expanded={isShown}
          onClick={onClick}
        >
          <Text variant="body-sm/medium" color="currentColor">
            {intl.string(t.CLEAN_UP_INACTIVE_GDMS_SORT)}
          </Text>

          <ArrowsUpDownIcon size="xxs" color="currentColor" />
        </Clickable>
      )}
    </Popout>
  );
};
