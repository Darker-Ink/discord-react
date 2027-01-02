import type { PluginHelpers, PluginMenuItem, PluginMenus } from '@discord/plugin-api';
import type { MenuProps } from 'discord-mana';
import { createContext, useContext, type ComponentType } from 'react';
import type { HelperTools } from './types';
import { withContext } from './wrap';

/** Where each menu is. What they get has at least what plugins are told. */
const MENUS: Record<keyof PluginMenus, [path: string, name: string]> = {
  message: ['@/features/messages/components/MessageMenu', 'MessageMenu'],
  'search-result': ['@/features/search/components/results/SearchResultMenu', 'SearchResultMenu'],
  user: ['@/features/user-menu/components/UserMenu', 'UserMenu'],
  'private-channel': ['@/features/user-menu/components/PrivateChannelMenu', 'PrivateChannelMenu'],
  channel: ['@/features/channel-list/components/ChannelMenu', 'ChannelMenu'],
  category: ['@/features/channel-list/components/CategoryMenu', 'CategoryMenu'],
  thread: ['@/features/channel-list/components/ThreadMenu', 'ThreadMenu'],
  server: ['@/shared/components/GuildMenu', 'GuildMenu'],
  'server-header': ['@/features/channel-list/components/HeaderMenu', 'HeaderMenu'],
};

type MenuComponent = ComponentType<MenuProps>;

/**
 * Menus read their items from what they're given, so a component can't add any. The menu of the app says what it's about,
 * and the first `Menu` in it adds the items.
 */
export const createAddMenuItems =
  ({ patch, getPart }: HelperTools): PluginHelpers['addMenuItems'] =>
  (menu, create) => {
    type About = PluginMenus[typeof menu];

    const AboutContext = createContext<About | null>(null);

    AboutContext.displayName = 'PluginMenuContext';

    const MenuWithItems = ({ Original, about, ...props }: { Original: MenuComponent; about: About } & MenuProps) => {
      const { MenuGroup, MenuItem } = getPart('mana');
      const items = create(about).filter((item): item is PluginMenuItem => item !== null);

      // Menus that open from this one aren't about the same.
      return (
        <AboutContext value={null}>
          <Original {...props}>
            {props.children}

            <MenuGroup>
              {items.map((item) => (
                <MenuItem key={item.id} {...item} />
              ))}
            </MenuGroup>
          </Original>
        </AboutContext>
      );
    };

    const addItems = (Original: MenuComponent) => {
      const MaybeWithItems = (props: MenuProps) => {
        const about = useContext(AboutContext);

        return about ? <MenuWithItems {...props} Original={Original} about={about} /> : <Original {...props} />;
      };

      return MaybeWithItems;
    };

    const [path, name] = MENUS[menu];
    const undoItems = patch<MenuComponent>('@mana/components/Menu/Menu', 'Menu', addItems);

    const undoContext = patch<ComponentType<About & object>>(path, name, (Original) => {
      return withContext(Original, AboutContext, (props) => props);
    });

    return () => {
      undoContext();
      undoItems();
    };
  };
