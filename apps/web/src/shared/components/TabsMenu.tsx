import { CircleCheckIcon, Menu, MenuGroup, MenuItem } from 'discord-mana';

interface TabsMenuProps<Id extends string> {
  navId: string;
  label: string;
  tabs: { id: Id; label: string }[];
  selectedId: Id | null;
  onSelect: (id: Id) => void;
  onClose: () => void;
}

/** The tabs that have no room next to the others. */
export const TabsMenu = <Id extends string>({
  navId,
  label,
  tabs,
  selectedId,
  onSelect,
  onClose,
}: TabsMenuProps<Id>) => (
  <Menu navId={navId} aria-label={label} hideScroller onClose={onClose} onSelect={onClose}>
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
);
