import { IdIcon, MenuItem } from 'discord-mana';
import { useDeveloperMode } from './useDeveloperMode';

/** The menu item to copy an id, which only developers see. Menus read their children, so this can't be a component. */
export const useCopyIdItem = (label: string, id: string) => {
  const isDeveloper = useDeveloperMode();

  return (
    isDeveloper && (
      <MenuItem
        id={`devmode-copy-id-${id}`}
        label={label}
        leadingAccessory={{ type: 'icon', icon: IdIcon }}
        action={() => void navigator.clipboard.writeText(id)}
      />
    )
  );
};
