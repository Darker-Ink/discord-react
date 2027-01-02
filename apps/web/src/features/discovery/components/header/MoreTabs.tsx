import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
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
} from 'discord-mana';
import { useRef } from 'react';
import type { DiscoveryTab } from './DiscoveryTabs';
import styles from './DiscoveryTabs.module.css';

interface MoreTabsProps<Id extends string> {
  tabs: (DiscoveryTab & { id: Id })[];
  selectedId: Id | null;
  onSelect: (id: Id) => void;
}

/** Opens the list of the tabs that don't fit. */
export const MoreTabs = <Id extends string>({ tabs, selectedId, onSelect }: MoreTabsProps<Id>) => {
  const ref = useRef<HTMLDivElement>(null);
  const isSelected = tabs.some(({ id }) => id === selectedId);
  const label = intl.string(t.MORE);

  return (
    <Popout
      targetElementRef={ref}
      position="bottom"
      align="left"
      renderPopout={({ closePopout }) => (
        <Menu
          navId="global-discovery-tabs-overflow-menu"
          aria-label={label}
          hideScroller
          onClose={closePopout}
          onSelect={closePopout}
        >
          <MenuGroup>
            {tabs.map((tab) => (
              <MenuItem
                key={tab.id}
                id={tab.id}
                label={tab.label}
                leadingAccessory={tab.id === selectedId ? { type: 'icon', icon: CircleCheckIcon } : undefined}
                action={() => onSelect(tab.id)}
              />
            ))}
          </MenuGroup>
        </Menu>
      )}
    >
      {(props, { isShown }) => {
        const Chevron = isShown ? ChevronSmallUpIcon : ChevronSmallDownIcon;

        return (
          <Clickable
            {...props}
            innerRef={ref}
            className={clsx(styles.tab, styles.more, isSelected && styles.moreSelected)}
            role="tab"
            aria-selected={isSelected}
            aria-label={label}
          >
            <Text variant="body-sm/semibold" color="none">
              {label}
            </Text>

            <Chevron size="xs" color="currentColor" />
          </Clickable>
        );
      }}
    </Popout>
  );
};
