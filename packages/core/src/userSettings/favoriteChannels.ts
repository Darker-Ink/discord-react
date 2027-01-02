import {
  PreloadedUserSettings_FavoriteChannel as SavedChannel,
  PreloadedUserSettings_FavoriteChannelType as FavoriteChannelType,
  type PreloadedUserSettings_Favorites as FavoritesSection,
} from 'discord-protos/dist/discord_protos/discord_users/v1/PreloadedUserSettings';
import { hasNitroFeature } from '@core/lib/nitro';
import type { User } from '@core/types';
import type { UserSettings } from './messages';

/** Of channels and categories together. */
export const MAX_FAVORITE_CHANNELS = 200;

const MAX_WITHOUT_NITRO = 3;

/** What the category for threads is called that were added by themselves. Discord doesn't translate it. */
export const AUTO_ADDED_CATEGORY = 'Auto-Added Threads';

/** A channel, DM, thread or category on the Favorites page. */
export interface FavoriteChannel {
  id: string;
  isCategory: boolean;

  /** Takes the place of the channel's name there. For a category it's the only name. */
  nickname: string | null;

  /** What kind of channel it was when it was added. */
  channelType?: number;

  position: number;
  parentId: string | null;

  /** For categories. */
  isCollapsed: boolean;
}

export type FavoriteThreadsMode = 'per-guild' | 'own-category' | 'never';

/** What happens with threads by itself. */
export interface FavoriteThreadRules {
  /** Where threads go when the user joins them. */
  autoAdd: FavoriteThreadsMode;

  /** Days without activity before a thread is removed. 0 waits until it's archived, null never removes one. */
  removeAfterDays: number | null;

  removeFrom: 'auto-added' | 'all';
}

/** What can be changed about a favorite when it's moved. */
export type FavoriteMove = Pick<FavoriteChannel, 'id'> & Partial<Pick<FavoriteChannel, 'position' | 'parentId'>>;

type SavedChannels = FavoritesSection['favoriteChannels'];

const isSavedCategory = ({ type }: SavedChannel) => type === FavoriteChannelType.CATEGORY;

/** From top to bottom. */
export const getFavoriteChannels = (section: FavoritesSection | undefined): FavoriteChannel[] => {
  return Object.entries(section?.favoriteChannels ?? {})
    .map(([id, channel]) => ({
      id,
      isCategory: isSavedCategory(channel),
      nickname: channel.nickname || null,
      channelType: channel.channelType?.value,
      position: channel.position,
      parentId: channel.parentId ? String(channel.parentId) : null,
      isCollapsed: channel.collapsed,
    }))
    .toSorted((a, b) => a.position - b.position);
};

/** Like Discord's client, it shows once there are favorites, unless the user turned it off. */
export const hasFavoritesPage = (section: FavoritesSection | undefined) => {
  return section?.guildVisible?.value ?? Object.keys(section?.favoriteChannels ?? {}).length > 0;
};

export const getFavoriteThreadRules = (settings: UserSettings | null): FavoriteThreadRules => {
  const section = settings?.favorites;
  const mode = section?.autoAddJoinedThreadsPerGuild ? 'per-guild' : 'own-category';

  return {
    autoAdd: section?.autoAddJoinedThreads ? mode : 'never',
    removeAfterDays: (section?.pruneInactiveThreads?.value ?? true) ? (section?.pruneInactiveThreadsDays ?? 0) : null,
    removeFrom: section?.pruneAllFavoritedThreads ? 'all' : 'auto-added',
  };
};

/** How many channels can be favorites. Categories don't count. */
export const getFavoriteChannelLimit = (user: User | null) => {
  return hasNitroFeature(user, 'favoriteChannels') ? MAX_FAVORITE_CHANNELS : MAX_WITHOUT_NITRO;
};

const getNextPosition = (channels: SavedChannels) => {
  return Math.max(0, ...Object.values(channels).map(({ position }) => position)) + 1;
};

export const addFavoriteChannel = (
  channels: SavedChannels,
  id: string,
  { type, parentId }: { type: number | undefined; parentId: string | null },
) => {
  const parent = parentId === null ? undefined : channels[parentId];

  channels[id] = SavedChannel.create({
    type: FavoriteChannelType.REFERENCE_ORIGINAL,
    channelType: type === undefined ? undefined : { value: type },
    position: getNextPosition(channels),
    parentId: parent && isSavedCategory(parent) ? BigInt(parentId!) : 0n,
  });
};

export const addFavoriteCategory = (channels: SavedChannels, id: string, name: string) => {
  channels[id] = SavedChannel.create({
    nickname: name,
    type: FavoriteChannelType.CATEGORY,
    position: getNextPosition(channels),
  });
};

/** The channels in a category stay, without one. */
export const removeFavoriteChannels = (channels: SavedChannels, ids: string[]) => {
  for (const id of ids) {
    delete channels[id];
  }

  for (const channel of Object.values(channels)) {
    if (ids.includes(String(channel.parentId))) {
      channel.parentId = 0n;
    }
  }
};

export const moveFavoriteChannels = (channels: SavedChannels, moves: FavoriteMove[]) => {
  for (const { id, position, parentId } of moves) {
    const channel = channels[id];

    if (!channel) {
      continue;
    }

    if (position !== undefined) {
      channel.position = position;
    }

    if (parentId !== undefined) {
      channel.parentId = BigInt(parentId ?? 0);
    }
  }
};
