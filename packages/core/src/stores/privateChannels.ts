import type { StoreApi } from 'zustand/vanilla';
import { ChannelType, DIRECT_MESSAGES } from '@core/constants';
import { compareSnowflakes, isListedPrivateChannel, isPrivateChannel, getSnowflakeAt, keepEqual } from '@core/lib';
import type { Channel } from '@core/types';
import { isFavorited } from '@core/unreads';
import type { ChannelsState } from './channels';
import { createDerivedStore } from './createDerivedStore';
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

  requestIds: string[];
  spamIds: string[];

  /** The channel of the DM with someone, by their user id. Requests are in it too. */
  directMessageIds: Record<string, string>;
}

const EMPTY: PrivateChannelsState = {
  ids: [],
  unreadIds: [],
  mentionCount: 0,
  requestIds: [],
  spamIds: [],
  directMessageIds: {},
};

const getDirectMessageIds = (channels: Channel[]) => {
  return Object.fromEntries(
    channels.flatMap(({ id, type, recipient_ids: [userId] = [] }) => {
      return type === ChannelType.DM && userId ? [[userId, id]] : [];
    }),
  );
};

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
  /** An answered message request goes to the top, even when its last message is old. */
  const getActivity = ({ id, is_message_request_timestamp: requestedAt }: Channel) => {
    const latestId = readStates.getState().readStates.get(id)?.latestId ?? id;
    const requestId = requestedAt ? getSnowflakeAt(Date.parse(requestedAt)) : '0';

    return compareSnowflakes(latestId, requestId) > 0 ? latestId : requestId;
  };

  const calculate = (previous: PrivateChannelsState): PrivateChannelsState => {
    const settings = guildSettings.getState().settings[DIRECT_MESSAGES];

    const all = Object.values(channels.getState().byGuild[DIRECT_MESSAGES] ?? {});

    const listed = all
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

    const getNewest = (isIncluded: (channel: Channel) => boolean | undefined) => {
      return all
        .filter(isIncluded)
        .sort((a, b) => compareSnowflakes(getActivity(b), getActivity(a)))
        .map(({ id }) => id);
    };

    const next: PrivateChannelsState = {
      ids,
      unreadIds,
      mentionCount: listed.reduce((sum, { mentionCount }) => sum + mentionCount, 0),
      requestIds: getNewest((channel) => channel.is_message_request && !channel.is_spam),
      spamIds: getNewest((channel) => channel.is_spam),
      directMessageIds: getDirectMessageIds(all),
    };

    return keepEqual(previous, next);
  };

  // Messages of servers don't change anything here.
  const ownReadStates: Pick<StoreApi<ReadStatesState>, 'subscribe'> = {
    subscribe: (listener) => {
      return readStates.subscribe((state, previous) => {
        const all = channels.getState().channels;

        if (!state.changedIds || state.changedIds.some((id) => all[id] && isPrivateChannel(all[id]))) {
          listener(state, previous);
        }
      });
    },
  };

  return createDerivedStore<PrivateChannelsState>([channels, guildSettings, ownReadStates], EMPTY, calculate);
};
