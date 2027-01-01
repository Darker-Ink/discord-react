import { omit } from '@core/lib';
import { getStreamKey, parseStreamKey } from '@core/voice/streamKey';
import { createEventStore } from './createEventStore';

export interface StreamPreview {
  /** A picture of the screen. Null when there's none. */
  url: string | null;

  isLoading: boolean;

  /** How often it was asked for since it worked. */
  tries: number;

  /** In milliseconds. */
  expiresAt: number;
}

export interface StreamPreviewsState {
  /** By stream key. */
  previews: Record<string, StreamPreview>;
}

const EMPTY: StreamPreview = { url: null, isLoading: false, tries: 0, expiresAt: 0 };

/** What someone's screen looks like before the user watches it. */
export const createStreamPreviewsStore = createEventStore<StreamPreviewsState>({
  initialState: { previews: {} },
  handlers: {
    STREAM_PREVIEW_REQUEST: ({ previews }, { streamKey }) => {
      const { tries, ...preview } = previews[streamKey] ?? EMPTY;

      return { previews: { ...previews, [streamKey]: { ...preview, tries: tries + 1, isLoading: true } } };
    },

    STREAM_PREVIEW_LOADED: ({ previews }, { streamKey, url, expiresAt }) => {
      const old = previews[streamKey] ?? EMPTY;

      return {
        previews: {
          ...previews,

          [streamKey]: {
            url: url ?? old.url,
            tries: url === undefined ? old.tries : 0,
            isLoading: false,
            expiresAt,
          },
        },
      };
    },

    VOICE_STATE_UPDATE_BATCH: (state, { voice_states: changes }) => {
      const ended = Object.keys(state.previews).filter((key) => {
        const { ownerId } = parseStreamKey(key);

        return changes.some((change) => {
          const { user_id: userId, guild_id: guildId = null, channel_id: channelId, self_stream: isStreaming } = change;

          return (
            userId === ownerId &&
            (!isStreaming || channelId === null || getStreamKey({ guildId, channelId, ownerId }) !== key)
          );
        });
      });

      return ended.length > 0 ? { previews: omit(state.previews, ...ended) } : state;
    },

    READY: () => ({ previews: {} }),
    LOGOUT: () => ({ previews: {} }),
  },
});
