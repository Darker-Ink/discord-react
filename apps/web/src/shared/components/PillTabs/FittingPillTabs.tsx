import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { ChevronSmallDownIcon, ChevronSmallUpIcon, Clickable, Popout, Text } from 'discord-mana';
import { useRef } from 'react';
import { TabsMenu } from '@/shared/components/TabsMenu';
import { useFittingCount } from '@/shared/hooks/useFittingCount';
import { moveTabFocus } from '@/shared/lib/moveTabFocus';
import { PillTabItem } from './PillTabItem';
import type { PillTabsProps } from './PillTabs';
import styles from './PillTabs.module.css';

const GAP = 16;

/** Stays free next to the tabs. */
const RESERVED = 200;

interface MoreTabsProps<Id extends string> extends Pick<PillTabsProps<Id>, 'tabs' | 'selectedId' | 'onSelect'> {
  menuId: string;
}

const MoreTabs = <Id extends string>({ menuId, tabs, selectedId, onSelect }: MoreTabsProps<Id>) => {
  const ref = useRef<HTMLDivElement>(null);
  const isSelected = tabs.some(({ id }) => id === selectedId);
  const label = intl.string(t.MORE);

  return (
    <Popout
      targetElementRef={ref}
      position="bottom"
      align="left"
      renderPopout={({ closePopout }) => (
        <TabsMenu
          navId={menuId}
          label={label}
          tabs={tabs}
          selectedId={selectedId}
          onSelect={onSelect}
          onClose={closePopout}
        />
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
            tabIndex={isSelected ? 0 : -1}
            aria-selected={isSelected}
            aria-label={label}
          >
            <Text variant="body-md/medium" color="none">
              {label}
            </Text>

            <Chevron size="sm" color="currentColor" />
          </Clickable>
        );
      }}
    </Popout>
  );
};

interface FittingPillTabsProps<Id extends string> extends PillTabsProps<Id> {
  /** Of the menu with the tabs that have no room. */
  menuId: string;
}

/** Tabs that go into a menu when the window gets too narrow for them. */
export const FittingPillTabs = <Id extends string>({ menuId, ...props }: FittingPillTabsProps<Id>) => {
  const { panelId, label, tabs, selectedId, onSelect } = props;
  const { rowRef, measureRef, count } = useFittingCount({ gap: GAP, reserved: RESERVED, min: 1, items: tabs });

  const renderTab = (tab: (typeof tabs)[number]) => (
    <PillTabItem
      key={tab.id}
      tab={tab}
      panelId={panelId}
      isSelected={tab.id === selectedId}
      onSelect={() => onSelect(tab.id)}
    />
  );

  return (
    <div ref={rowRef} className={styles.fitting}>
      <div ref={measureRef} className={styles.measures} aria-hidden inert>
        {tabs.map(renderTab)}
        <MoreTabs menuId={menuId} tabs={[]} selectedId={selectedId} onSelect={onSelect} />
      </div>

      <div
        className={styles.tabs}
        role="tablist"
        aria-orientation="horizontal"
        aria-label={label}
        onKeyDown={moveTabFocus}
      >
        {tabs.slice(0, count).map(renderTab)}

        {count < tabs.length && (
          <MoreTabs menuId={menuId} tabs={tabs.slice(count)} selectedId={selectedId} onSelect={onSelect} />
        )}
      </div>
    </div>
  );
};
