import { IdIcon, MenuItem } from 'discord-mana';
import { useDeveloperMode } from './useDeveloperMode';

interface CopyIdItemOptions {
  /** For menus that have their icons after the text. */
  isIconLast?: boolean;
}

/** The menu item to copy an id, which only developers see. Menus read their children, so this can't be a component. */
export const useCopyIdItem = (label: string, id: string, { isIconLast = false }: CopyIdItemOptions = {}) => {
  const isDeveloper = useDeveloperMode();

  return (
    isDeveloper && (
      <MenuItem
        id={`devmode-copy-id-${id}`}
        label={label}
        icon={isIconLast ? IdIcon : undefined}
        leadingAccessory={isIconLast ? undefined : { type: 'icon', icon: IdIcon }}
        action={() => void navigator.clipboard.writeText(id)}
      />
    )
  );
};
