import { createStore, type StoreApi } from 'zustand/vanilla';
import { DIRECT_MESSAGES } from '@core/constants';
import {
  compareSnowflakes,
  createScheduler,
  isEqual,
  isListedPrivateChannel,
  isPrivateChannel,
  getSnowflakeAt,
} from '@core/lib';
import type { Channel } from '@core/types';
import { isFavorited } from '@core/unreads';
import type { ChannelsState } from './channels';
import type { GuildSettingsState } from './guildSettings';
import type { ReadStatesState } from './readStates';

/** The server list only has space for this many. */
const MAX_UNREAD = 20;

export interface PrivateChannelsState {
  /** The DMs and group DMs in the order of the list: pinned ones, then the ones with the newest messages. */
  ids: string[];

  /** The ones that are in the server list because of new messages. */
  unreadIds: string[];

  /** Of all of them together. */
  mentionCount: number;
}

interface UsedStores {
  channels: StoreApi<ChannelsState>;
  guildSettings: StoreApi<GuildSettingsState>;
  readStates: StoreApi<ReadStatesState>;
}

/** Follows the other stores, so that the lists don't have to sort for every message. */
export const createPrivateChannelsStore = ({
  channels,
  guildSettings,
  readStates,
}: UsedStores): StoreApi<PrivateChannelsState> => {
  const store = createStore<PrivateChannelsState>(() => ({ ids: [], unreadIds: [], mentionCount: 0 }));

  /** An answered message request goes to the top, even when its last message is old. */
  const getActivity = ({ id, is_message_request_timestamp: requestedAt }: Channel) => {
    const latestId = readStates.getState().readStates.get(id)?.latestId ?? id;
    const requestId = requestedAt ? getSnowflakeAt(Date.parse(requestedAt)) : '0';

    return compareSnowflakes(latestId, requestId) > 0 ? latestId : requestId;
  };

  const update = () => {
    const previous = store.getState();
    const settings = guildSettings.getState().settings[DIRECT_MESSAGES];

    const listed = Object.values(channels.getState().byGuild[DIRECT_MESSAGES] ?? {})
      .filter(isListedPrivateChannel)
      .map((channel) => ({
        id: channel.id,
        activity: getActivity(channel),
        isPinned: isFavorited(channel.id, settings),
        mentionCount: readStates.getState().readStates.get(channel.id)?.mentionCount ?? 0,
      }))
      .sort((a, b) => Number(b.isPinned) - Number(a.isPinned) || compareSnowflakes(b.activity, a.activity));

    const ids = listed.map(({ id }) => id);
    const unreadIds = listed.flatMap(({ id, mentionCount }) => (mentionCount > 0 ? [id] : [])).slice(0, MAX_UNREAD);

    const next = {
      ids: isEqual(previous.ids, ids) ? previous.ids : ids,
      unreadIds: isEqual(previous.unreadIds, unreadIds) ? previous.unreadIds : unreadIds,
      mentionCount: listed.reduce((sum, { mentionCount }) => sum + mentionCount, 0),
    };

    if (!isEqual(previous, next)) {
      store.setState(next);
    }
  };

  const schedule = createScheduler(update);

  channels.subscribe(schedule);
  guildSettings.subscribe(schedule);

  // Messages of servers don't change anything here.
  readStates.subscribe(({ changedIds }) => {
    const all = channels.getState().channels;

    if (!changedIds || changedIds.some((id) => all[id] && isPrivateChannel(all[id]))) {
      schedule();
    }
  });

  return store;
};
