import { intl, t } from '@discord/i18n';
import { Menu, MenuGroup, MenuItem } from 'discord-mana';
import { useState } from 'react';
import { useSettingsTree } from '@/features/settings/hooks/useSettingsTree';
import { createUserSettings } from '@/features/settings/lib/createUserSettings';
import type { PageNode, RootNode, SectionNode } from '@/features/settings/lib/nodes/types';
import { openSettings } from '@/features/settings/lib/openSettings';

const getSections = (root: RootNode) => root.items as SectionNode[];
const getPages = (section: SectionNode) => section.items as PageNode[];

/** What each page and section needs for the menu, by key. The tree never changes, so these are always the same hooks. */
const useTexts = (root: RootNode) => {
  const sections = getSections(root);
  const pages = sections.flatMap(getPages);

  return {
    titles: new Map([...sections, ...pages].map((node) => [node.key, node.useTitle()])),
    menus: new Map(pages.map((page) => [page.key, page.useMenu?.()])),
  };
};

/** All pages of the user settings, and some settings that can be changed without opening them. */
export const SettingsMenu = ({ onClose }: { onClose: () => void }) => {
  const [allSettings] = useState(createUserSettings);
  const { root } = useSettingsTree(allSettings, '');
  const { titles, menus } = useTexts(allSettings);

  return (
    <Menu
      navId="settings-menu"
      aria-label={intl.string(t.USER_ACTIONS_MENU_LABEL)}
      onClose={onClose}
      onSelect={undefined}
    >
      {getSections(root).map((section) => {
        const title = titles.get(section.key);

        return (
          <MenuGroup key={section.key} label={section.isTitleHidden || section.isPinned ? undefined : title}>
            {getPages(section).map(({ key, icon, isDestructive, onSelect }) => (
              <MenuItem
                key={key}
                id={key}
                label={titles.get(key)}
                leadingAccessory={icon && { type: 'icon', icon }}
                color={isDestructive ? 'danger' : undefined}
                action={onSelect ?? (() => openSettings(key))}
              >
                {menus.get(key)}
              </MenuItem>
            ))}
          </MenuGroup>
        );
      })}
    </Menu>
  );
};
