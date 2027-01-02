import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { MenuGroup, MenuItem, StarIcon } from 'discord-mana';
import { useFavoriteChannels } from '@/shared/hooks/useFavoriteChannels';
import { addFavorites, removeFavorite } from '@/features/favorites/lib/favorites';

/** The menu items that put a channel or DM in Favorites, and take it out. */
export const useFavoriteItems = (channel: Channel) => {
  const favorites = useFavoriteChannels();
  const categories = favorites.filter(({ isCategory }) => isCategory);
  const isFavorite = favorites.some(({ id }) => id === channel.id);
  const label = intl.string(t.FAVORITES_GUILD_ADD_TO_FAVORITES);

  if (isFavorite) {
    return {
      remove: (
        <MenuItem
          id="remove-favorite"
          label={intl.string(t.FAVORITES_GUILD_REMOVE_FROM_FAVORITES)}
          color="danger"
          action={() => removeFavorite(channel)}
        />
      ),
    };
  }

  const add = (parentId?: string) => addFavorites([channel.id], parentId);

  // With a submenu, clicking the item itself adds it too.
  return {
    add: (
      <MenuItem id="favorite" label={label} iconLeft={StarIcon} action={() => add()}>
        {categories.length > 0 && (
          <>
            <MenuGroup>
              <MenuItem
                id="favorite-uncategorized"
                label={intl.string(t.FAVORITES_GUILD_ADD_TO_FAVORITES_DEFAULT_CATEGORY)}
                action={() => add()}
              />
            </MenuGroup>

            <MenuGroup>
              {categories.map(({ id, nickname }) => (
                <MenuItem key={id} id={`favorite-${id}`} label={nickname ?? ''} action={() => add(id)} />
              ))}
            </MenuGroup>
          </>
        )}
      </MenuItem>
    ),
  };
};
