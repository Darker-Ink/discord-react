import { getUserSetting, type HistoryPosition } from '@discord/core';
import { accessibility } from '@discord/settings';
import { client } from '@/shared/lib/client';

const MIN_PAGE_SIZE = 10;
const MAX_PAGE_SIZE = 30;

/** What's above and below the messages. */
const SURROUNDING_HEIGHT = 145;

const MIN_LIST_HEIGHT = 400;

/** How high a usual message is, with the default text size. */
const MESSAGE_HEIGHT = 91;
const COMPACT_MESSAGE_HEIGHT = 65;

/** A bit more than what's needed to fill the list. */
const getFullScreen = () => {
  const isCompact = getUserSetting(client.stores.userSettings.getState().settings, 'messageDisplayCompact');
  const scale = accessibility.get('fontSize') / accessibility.settings.fontSize.default;
  const messageHeight = (isCompact ? COMPACT_MESSAGE_HEIGHT : MESSAGE_HEIGHT) * scale;
  const listHeight = Math.max(window.innerHeight - SURROUNDING_HEIGHT, MIN_LIST_HEIGHT);
  const count = Math.ceil(1.05 * Math.ceil(listHeight / messageHeight));

  return Math.min(Math.max(count, MIN_PAGE_SIZE), MAX_PAGE_SIZE);
};

/** How many messages to load at once. */
export const getPageSize = (position: HistoryPosition) => {
  if (position === 'around') {
    return MAX_PAGE_SIZE;
  }

  return position === 'latest' ? getFullScreen() : Math.min(2 * getFullScreen(), MAX_PAGE_SIZE);
};
