import { MessageType } from 'discord-api-types/v10';
import { DIRECT_MESSAGES, ReadStateType } from '@core/constants';
import type { AppDispatcher } from '@core/events';
import { isNewer, isPrivateChannel } from '@core/lib';
import type { GatewayReadState, Message } from '@core/types';
import { isChannelMuted, isMentioned } from '@core/unreads';
import type { createChannelsStore } from './channels';
import { createEventStore } from './createEventStore';
import type { createCurrentUserStore } from './currentUser';
import type { createGuildSettingsStore } from './guildSettings';
import type { createMembersStore } from './members';
import { isBlockedOrIgnored, type createRelationshipsStore } from './relationships';

export interface ReadState {
  lastMessageId: string;
  mentionCount: number;

  /** Pins after this one are new. */
  lastPinTimestamp?: string | null;
}

export interface ReadStatesState {
  /** By channel id. */
  readStates: Record<string, ReadState>;
}

interface UsedStores {
  currentUser: ReturnType<typeof createCurrentUserStore>;
  channels: ReturnType<typeof createChannelsStore>;
  members: ReturnType<typeof createMembersStore>;
  guildSettings: ReturnType<typeof createGuildSettingsStore>;
  relationships: ReturnType<typeof createRelationshipsStore>;
}

const isForChannel = ({ read_state_type: type = ReadStateType.Channel }: GatewayReadState) => {
  return type === ReadStateType.Channel;
};

const toReadState = (raw: GatewayReadState): ReadState => ({
  lastMessageId: String(raw.last_message_id ?? 0),
  mentionCount: raw.mention_count ?? 0,
  lastPinTimestamp: raw.last_pin_timestamp,
});

export const createPingCheck = ({ currentUser, channels, members, guildSettings, relationships }: UsedStores) => {
  /** Whether a message adds to the red number of its channel. */
  return (message: Message) => {
    const userId = currentUser.getState().user?.id;
    const channel = channels.getState().channels[message.channel_id];

    if (!userId || !channel || isBlockedOrIgnored(relationships.getState(), message.author.id)) {
      return false;
    }

    const guildId = channel.guild_id;
    const settings = guildSettings.getState().settings[guildId ?? DIRECT_MESSAGES];
    const member = guildId ? members.getState().members[guildId]?.[userId] : undefined;
    const isPing = isMentioned(message, { userId, member, settings });

    if (!isPrivateChannel(channel)) {
      return isPing;
    }

    return message.type !== MessageType.RecipientRemove && (isPing || !isChannelMuted(channel, settings));
  };
};

/** Discord doesn't send events for most changes, so every client counts for itself. */
export const createReadStatesStore = (dispatcher: AppDispatcher, stores: UsedStores) => {
  const isPing = createPingCheck(stores);

  return createEventStore<ReadStatesState>({
    initialState: { readStates: {} },
    handlers: {
      READY: (_state, { readStates }) => ({
        readStates: Object.fromEntries(readStates.filter(isForChannel).map((raw) => [raw.id, toReadState(raw)])),
      }),

      MESSAGE_CREATE: (state, message) => {
        const { readStates } = state;
        const channelId = message.channel_id;
        const readState = readStates[channelId];

        // Sending a message reads the channel.
        if (message.author.id === stores.currentUser.getState().user?.id) {
          return {
            readStates: { ...readStates, [channelId]: { ...readState, lastMessageId: message.id, mentionCount: 0 } },
          };
        }

        if (!isPing(message)) {
          return state;
        }

        return {
          readStates: {
            ...readStates,
            [channelId]: {
              ...readState,
              lastMessageId: readState?.lastMessageId ?? '0',
              mentionCount: (readState?.mentionCount ?? 0) + 1,
            },
          },
        };
      },

      MESSAGE_ACK: (state, ack) => {
        const isOlder = isNewer(state.readStates[ack.channel_id]?.lastMessageId, ack.message_id);

        // Another device can be behind. Going back only happens with "Mark Unread".
        if ((ack.ack_type ?? ReadStateType.Channel) !== ReadStateType.Channel || (isOlder && !ack.manual)) {
          return state;
        }

        return {
          readStates: {
            ...state.readStates,
            [ack.channel_id]: {
              ...state.readStates[ack.channel_id],
              lastMessageId: ack.message_id,
              mentionCount: ack.mention_count ?? 0,
            },
          },
        };
      },

      CHANNEL_PINS_ACK: ({ readStates }, { channel_id: channelId, timestamp }) => {
        const readState = readStates[channelId] ?? { lastMessageId: '0', mentionCount: 0 };

        return { readStates: { ...readStates, [channelId]: { ...readState, lastPinTimestamp: timestamp } } };
      },

      LOGOUT: () => ({ readStates: {} }),
    },
  })(dispatcher);
};
