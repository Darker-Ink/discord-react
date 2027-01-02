import { DAY, MINUTE } from '@core/constants';
import { getSnowflakeTime, isThread } from '@core/lib';
import { AUTO_ADDED_CATEGORY, getFavoriteChannels, getFavoriteThreadRules, hasFavoritesPage } from '@core/userSettings';
import type { ActionContext } from '@core/actions/context';
import type { Channel } from '@core/types';
import type { createFavoriteChannelActions } from './favoriteChannels';

type FavoriteChannelActions = ReturnType<typeof createFavoriteChannelActions>;

const normalize = (name: string) => name.trim().toLowerCase();

const isRecent = (time: string | undefined) => time !== undefined && Date.now() - Date.parse(time) < MINUTE;

const getLastActivity = ({ id, thread_metadata: metadata }: Channel, latestId: string | null | undefined) => {
  return Math.max(getSnowflakeTime(latestId ?? id), Date.parse(metadata?.archive_timestamp ?? '') || 0);
};

/** Puts threads on the Favorites page when the user joins them, and takes them off again when they're over. */
export const createFavoriteThreadActions = (
  { dispatcher, stores, unreads }: ActionContext,
  { addFavoriteChannels, removeFavoriteChannel }: FavoriteChannelActions,
) => {
  const getSettings = () => stores.userSettings.getState().settings;
  const getFavorites = () => getFavoriteChannels(getSettings()?.favorites);
  const getChannel = (id: string) => stores.channels.getState().channels[id];
  const getGuilds = () => stores.guilds.getState().guilds;
  const isFavorite = (channelId: string) => getFavorites().some(({ id }) => id === channelId);
  const isOwn = (userId: string | undefined) => userId === stores.currentUser.getState().user?.id;
  const isPageShown = () => hasFavoritesPage(getSettings()?.favorites);

  const addJoined = (threadId: string) => {
    const { autoAdd } = getFavoriteThreadRules(getSettings());
    const thread = getChannel(threadId);

    if (autoAdd === 'never' || !isPageShown() || !thread || !isThread(thread) || isFavorite(threadId)) {
      return;
    }

    const guildName = autoAdd === 'per-guild' ? getGuilds()[thread.guild_id ?? '']?.name : undefined;

    addFavoriteChannels([threadId], { category: guildName || AUTO_ADDED_CATEGORY });
  };

  const remove = (channelId: string) => {
    if (isFavorite(channelId)) {
      removeFavoriteChannel(channelId);
    }
  };

  /** The categories that joined threads go to. The first one of each name counts. */
  const getAutoCategoryIds = () => {
    const isPerGuild = getFavoriteThreadRules(getSettings()).autoAdd === 'per-guild';
    const guildNames = isPerGuild ? Object.values(getGuilds()).map(({ name }) => normalize(name)) : [];
    const names = new Set([normalize(AUTO_ADDED_CATEGORY), ...guildNames]);

    return getFavorites().flatMap(({ id, isCategory, nickname }) => {
      return isCategory && names.delete(normalize(nickname ?? '')) ? [id] : [];
    });
  };

  /** Removes the read threads that are over. `openId` stays, the user is looking at it. */
  const pruneFavoriteThreads = (openId?: string | null) => {
    const { removeAfterDays, removeFrom } = getFavoriteThreadRules(getSettings());

    if (removeAfterDays === null || !isPageShown()) {
      return;
    }

    const categoryIds = removeFrom === 'all' ? null : getAutoCategoryIds();
    const { readStates } = stores.readStates.getState();

    for (const { id, parentId } of getFavorites()) {
      const thread = getChannel(id);
      const isCovered = categoryIds === null || (parentId !== null && categoryIds.includes(parentId));

      if (
        !thread ||
        !isThread(thread) ||
        !isCovered ||
        id === openId ||
        unreads.needsRead(thread, readStates.get(id))
      ) {
        continue;
      }

      const isOld =
        removeAfterDays > 0 &&
        getLastActivity(thread, readStates.get(id)?.latestId) < Date.now() - removeAfterDays * DAY;

      if (thread.thread_metadata?.archived || isOld) {
        removeFavoriteChannel(id);
      }
    }
  };

  dispatcher.subscribe('CHANNEL_DELETE', ({ id }) => remove(id));
  dispatcher.subscribe('THREAD_DELETE', ({ id }) => remove(id));

  dispatcher.subscribe('THREAD_CREATE', ({ id, member }) => {
    if (isRecent(member?.join_timestamp)) {
      addJoined(id);
    }
  });

  dispatcher.subscribe('THREAD_MEMBER_UPDATE', ({ id, user_id: userId, join_timestamp: joinedAt }) => {
    if (id && isOwn(userId) && isRecent(joinedAt)) {
      addJoined(id);
    }
  });

  dispatcher.subscribe('THREAD_MEMBERS_UPDATE', ({ id, added_members: added, removed_member_ids: removed }) => {
    if (removed?.some(isOwn)) {
      remove(id);
    } else if (added?.some(({ user_id: userId }) => isOwn(userId))) {
      addJoined(id);
    }
  });

  return { pruneFavoriteThreads };
};
