import type { AppDispatcher } from '@core/events';
import { omit, updateItems, updateKey } from '@core/lib';
import type { Message, MessagePin } from '@core/types';
import { createEventStore } from './createEventStore';
import { applyUpdate } from './messages/applyUpdate';
import { createMessageHandlers, type MessageHandlerStores, type MessageIds } from './messages/messageHandlers';

export interface ChannelPins {
  /** Newest first. */
  items: MessagePin[];

  status: 'loading' | 'loaded' | 'failed';
  hasMore: boolean;
}

export interface PinsState {
  /** By channel id, for the ones whose pins were opened. */
  pins: Record<string, ChannelPins>;
}

const NOT_LOADED: ChannelPins = { items: [], hasMore: true, status: 'loading' };

const removeMessages = ({ pins }: PinsState, channelId: string, ids: string[]) => ({
  pins: updateKey(pins, channelId, (known) => {
    const items = known.items.filter(({ message }) => !ids.includes(message.id));

    return items.length === known.items.length ? known : { ...known, items };
  }),
});

const changeMessage = (
  state: PinsState,
  { channel_id: channelId, message_id: messageId }: MessageIds,
  update: (message: Message) => Message,
) => {
  const pins = updateKey(state.pins, channelId, (known) => {
    const items = updateItems(known.items, (pin) => {
      const message = pin.message.id === messageId ? update(pin.message) : pin.message;

      return message === pin.message ? pin : { ...pin, message };
    });

    return items === known.items ? known : { ...known, items };
  });

  return pins === state.pins ? state : { pins };
};

export const createPinsStore = (dispatcher: AppDispatcher, stores: MessageHandlerStores) => {
  const { channels } = stores;

  const removeUnknown = ({ pins }: PinsState) => {
    const known = channels.getState().channels;

    return { pins: omit(pins, ...Object.keys(pins).filter((id) => !(id in known))) };
  };

  return createEventStore<PinsState>({
    initialState: { pins: {} },
    handlers: {
      READY: () => ({ pins: {} }),

      PINS_LOAD_START: ({ pins }, { channelId }) => ({
        pins: { ...pins, [channelId]: { ...(pins[channelId] ?? NOT_LOADED), status: 'loading' } },
      }),

      PINS_LOAD_FAILED: ({ pins }, { channelId }) => ({
        pins: updateKey(pins, channelId, (known) => ({ ...known, status: 'failed' })),
      }),

      PINS_LOADED: ({ pins }, { channelId, pins: loaded, isFirstPage, hasMore }) => ({
        pins: updateKey(pins, channelId, ({ items }) => ({
          items: isFirstPage ? loaded : [...items, ...loaded],
          hasMore,
          status: 'loaded',
        })),
      }),

      ...createMessageHandlers(changeMessage, stores),

      // There's no event for pins that has the message, but the message itself changes.
      MESSAGE_UPDATE: ({ pins }, update) => ({
        pins: updateKey(pins, update.channel_id, (known) => {
          const index = known.items.findIndex(({ message }) => message.id === update.id);

          if (index === -1) {
            return update.pinned && update.author && known.status === 'loaded'
              ? {
                  ...known,
                  items: [{ pinned_at: new Date().toISOString(), message: update as Message }, ...known.items],
                }
              : known;
          }

          if (update.pinned === false) {
            return { ...known, items: known.items.toSpliced(index, 1) };
          }

          const pin = known.items[index];
          const message = applyUpdate(pin.message, update);

          return { ...known, items: known.items.with(index, { ...pin, message }) };
        }),
      }),

      MESSAGE_DELETE: (state, { channel_id: channelId, id }) => removeMessages(state, channelId, [id]),
      MESSAGE_DELETE_BULK: (state, { channel_id: channelId, ids }) => removeMessages(state, channelId, ids),

      CHANNEL_DELETE: removeUnknown,
      THREAD_DELETE: removeUnknown,
      GUILD_DELETE: removeUnknown,

      LOGOUT: () => ({ pins: {} }),
    },
  })(dispatcher);
};
