import type { ActionContext } from '@core/actions/context';
import { Routes } from '@core/constants';
import { hasExpiredMedia } from '@core/lib';
import type { MessagePin, MessageReference } from '@core/types';
import { createUnarchiver } from './unarchive';

const PAGE_SIZE = 50;

export const createPinActions = (context: ActionContext) => {
  const { rest, dispatcher, stores } = context;
  const unarchive = createUnarchiver(context);

  /** Newest first. For more, `before` is the `pinned_at` of the last one. */
  const getPins = (channelId: string, before?: string) => {
    return rest.get<{ items: MessagePin[]; has_more: boolean }>(Routes.messages.pins(channelId), {
      query: { limit: PAGE_SIZE, before },
    });
  };

  return {
    getPins,

    /** Puts the next page of pins in the store, or the first one. Does nothing when all are there. */
    loadPins: async (channelId: string) => {
      const known = stores.pins.getState().pins[channelId];
      const isExpired = known?.items.some(({ message }) => hasExpiredMedia(message)) ?? false;

      if (known?.status === 'loading' || (known?.hasMore === false && !isExpired)) {
        return;
      }

      const before = isExpired ? undefined : known?.items.at(-1)?.pinned_at;

      dispatcher.dispatch('PINS_LOAD_START', { channelId });

      try {
        const { items, has_more: hasMore } = await getPins(channelId, before);

        dispatcher.dispatch('PINS_LOADED', { channelId, pins: items, isFirstPage: !before, hasMore });
      } catch {
        dispatcher.dispatch('PINS_LOAD_FAILED', { channelId });
      }
    },

    pin: async ({ channel_id: channelId, id }: MessageReference) => {
      await unarchive(channelId);
      await rest.put(Routes.messages.pin(channelId, id));
    },

    unpin: async ({ channel_id: channelId, id }: MessageReference) => {
      await unarchive(channelId);
      await rest.delete(Routes.messages.pin(channelId, id));
    },
  };
};
