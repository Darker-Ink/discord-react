import { omit, updateKey } from '@core/lib';
import type { DraftUpload } from '@core/types';
import { createEventStore } from './createEventStore';

export interface UploadsState {
  /** By channel id, the files for the next message. */
  uploads: Record<string, DraftUpload[]>;
}

export const createUploadsStore = createEventStore<UploadsState>({
  initialState: { uploads: {} },
  handlers: {
    UPLOADS_ADD: ({ uploads }, { channelId, uploads: added }) => ({
      uploads: { ...uploads, [channelId]: [...(uploads[channelId] ?? []), ...added] },
    }),

    UPLOAD_CHANGE: ({ uploads }, { channelId, id, change }) => ({
      uploads: updateKey(uploads, channelId, (known) => {
        return known.map((upload) => (upload.id === id ? { ...upload, ...change } : upload));
      }),
    }),

    UPLOADS_REMOVE: ({ uploads }, { channelId, ids }) => {
      const left = uploads[channelId]?.filter(({ id }) => !ids.includes(id)) ?? [];

      return { uploads: left.length > 0 ? { ...uploads, [channelId]: left } : omit(uploads, channelId) };
    },

    LOGOUT: () => ({ uploads: {} }),
  },
});
