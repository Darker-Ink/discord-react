import { MenuCheckboxItem, MenuGroup, MenuRadioItem } from 'discord-mana';
import type { RadioNode, ToggleNode } from './types';

/*
 * Settings as items of a menu, for pages with `useMenu`. They are hooks and not components, because menus read their
 * children.
 */

/** `label` is for when the menu has a shorter one than the settings. */
export const useToggleItem = ({ key, useTitle, useValue, setValue }: ToggleNode, label?: string) => {
  const title = useTitle();
  const value = useValue();

  return <MenuCheckboxItem key={key} id={key} label={label ?? title} checked={value} action={() => setValue(!value)} />;
};

export const useRadioItems = ({ key, useValue, setValue, useOptions }: RadioNode) => {
  const value: unknown = useValue();

  return useOptions().map((option) => (
    <MenuRadioItem
      key={option.value}
      id={`${key}-${option.value}`}
      group={key}
      label={option.name}
      checked={value === option.value}
      action={() => setValue(option.value)}
    />
  ));
};

/** The choices under the name of the setting. */
export const useRadioGroup = (node: RadioNode) => {
  const title = node.useTitle();
  const items = useRadioItems(node);

  return (
    <MenuGroup key={node.key} label={title}>
      {items}
    </MenuGroup>
  );
};
