import { Permissions, THREAD_TYPES } from '@core/constants';
import { createSnowflake, isPrivateChannel } from '@core/lib';
import {
  addFavoriteCategory,
  addFavoriteChannel,
  getFavoriteChannelLimit,
  getFavoriteChannels,
  hasFavoritesPage,
  MAX_FAVORITE_CHANNELS,
  moveFavoriteChannels,
  removeFavoriteChannels,
  type FavoriteChannel,
  type FavoriteMove,
  type FavoriteThreadRules,
  type Section,
} from '@core/userSettings';
import type { ActionContext } from '@core/actions/context';
import type { SettingsEditor } from './createSettingsEditor';

type Favorites = Section<'settings', 'favorites'>;

/** How many there can be, when there's no space for one more. */
export type FavoritesFull = number;

export const createFavoriteChannelActions = (context: ActionContext, { edit }: SettingsEditor) => {
  const { stores, permissions } = context;

  const getSection = () => stores.userSettings.getState().settings?.favorites;
  const getChannel = (id: string) => stores.channels.getState().channels[id];

  /** Channels that were deleted, or that the user can't see anymore. */
  const isGone = ({ id, isCategory, channelType }: FavoriteChannel) => {
    const channel = getChannel(id);

    if (isCategory) {
      return false;
    }

    // Closed threads are only loaded when they're needed.
    if (!channel) {
      return channelType === undefined || !THREAD_TYPES.has(channelType);
    }

    return !isPrivateChannel(channel) && !permissions.canInChannel(id, Permissions.ViewChannel);
  };

  const getCurrent = () => getFavoriteChannels(getSection()).filter((favorite) => !isGone(favorite));

  const change = (update: (section: Favorites) => void) => {
    edit('settings', 'favorites', (section) => {
      removeFavoriteChannels(
        section.favoriteChannels,
        getFavoriteChannels(section)
          .filter(isGone)
          .map(({ id }) => id),
      );

      update(section);
    });
  };

  /** Null when there's space for `channelCount` more channels, and a category. */
  const getFullLimit = (channelCount: number, isNewCategory: boolean): FavoritesFull | null => {
    const current = getCurrent();
    const limit = getFavoriteChannelLimit(stores.currentUser.getState().user);

    if (current.length + channelCount + Number(isNewCategory) > MAX_FAVORITE_CHANNELS) {
      return MAX_FAVORITE_CHANNELS;
    }

    return channelCount > 0 && current.filter(({ isCategory }) => !isCategory).length + channelCount > limit
      ? limit
      : null;
  };

  const isSameName = (a: string | null, b: string) => a?.trim().toLowerCase() === b.trim().toLowerCase();

  return {
    /**
     * Adds them to Favorites, without the ones that are in there. `category` is the name of a category that's made when
     * there's none. Returns how many there can be when there's no space for all of them.
     */
    addFavoriteChannels: (
      channelIds: string[],
      { parentId = null, category }: { parentId?: string | null; category?: string } = {},
    ): FavoritesFull | null => {
      const current = getCurrent();
      const added = channelIds.filter((channelId) => !current.some(({ id }) => id === channelId));

      const existing =
        category && current.find(({ isCategory, nickname }) => isCategory && isSameName(nickname, category));

      const newCategoryId = category && !existing ? createSnowflake() : null;
      const full = getFullLimit(added.length, newCategoryId !== null);

      if (full !== null || added.length === 0) {
        return full;
      }

      const isShown = hasFavoritesPage(getSection());

      change((section) => {
        if (newCategoryId && category) {
          addFavoriteCategory(section.favoriteChannels, newCategoryId, category.trim());
        }

        for (const id of added) {
          addFavoriteChannel(section.favoriteChannels, id, {
            type: getChannel(id)?.type,
            parentId: newCategoryId ?? (existing ? existing.id : parentId),
          });
        }

        if (!isShown) {
          section.guildVisible = { value: true };
        }
      });

      return null;
    },

    /** Returns how many there can be when there's no space for it. */
    createFavoriteCategory: (name: string): FavoritesFull | null => {
      const full = getFullLimit(0, true);
      const id = createSnowflake();

      if (full === null) {
        change((section) => addFavoriteCategory(section.favoriteChannels, id, name.trim()));
      }

      return full;
    },

    removeFavoriteChannel: (id: string) => {
      change((section) => removeFavoriteChannels(section.favoriteChannels, [id]));
    },

    /** An empty name brings back the channel's own. */
    setFavoriteNickname: (id: string, nickname: string) => {
      change(({ favoriteChannels: { [id]: favorite } }) => {
        if (favorite) {
          favorite.nickname = nickname;
        }
      });
    },

    moveFavoriteChannels: (moves: FavoriteMove[]) => {
      change((section) => moveFavoriteChannels(section.favoriteChannels, moves));
    },

    setFavoritesCollapsed: (ids: string[], isCollapsed: boolean) => {
      change(({ favoriteChannels }) => {
        for (const id of ids) {
          if (favoriteChannels[id]) {
            favoriteChannels[id].collapsed = isCollapsed;
          }
        }
      });
    },

    setFavoriteThreadRules: ({ autoAdd, removeAfterDays, removeFrom }: FavoriteThreadRules) => {
      edit('settings', 'favorites', (section) => {
        section.autoAddJoinedThreads = autoAdd !== 'never';
        section.autoAddJoinedThreadsPerGuild = autoAdd === 'per-guild';
        section.pruneInactiveThreads = { value: removeAfterDays !== null };

        if (removeAfterDays !== null) {
          section.pruneInactiveThreadsDays = removeAfterDays;
          section.pruneAllFavoritedThreads = removeFrom === 'all';
        }
      });
    },

    /** Removes all of them, and everything that was set for them. */
    resetFavoriteChannels: () => {
      edit('settings', 'favorites', (section) => {
        section.favoriteChannels = {};
        section.guildVisible = undefined;
        section.muted = false;
        section.autoAddJoinedThreads = false;
        section.autoAddJoinedThreadsPerGuild = false;
        section.pruneInactiveThreads = undefined;
        section.pruneInactiveThreadsDays = 0;
        section.pruneAllFavoritedThreads = false;
      });
    },

    /** Gets the favorite threads that aren't loaded, because they're closed. */
    getMissingFavoriteThreads: () => {
      return getFavoriteChannels(getSection()).flatMap(({ id, channelType }) => {
        return !getChannel(id) && channelType !== undefined && THREAD_TYPES.has(channelType) ? [id] : [];
      });
    },
  };
};
