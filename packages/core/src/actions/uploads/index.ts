import type { ActionContext } from '@core/actions/context';
import type { DraftUpload, OutgoingFile } from '@core/types';
import type { Uploader } from './createUploader';
import { toSendError } from './uploadError';

export { createUploader, type OutgoingAttachment, type Uploader } from './createUploader';
export { toSendError, UploadError } from './uploadError';

/** Files upload as soon as they're attached, so sending the message doesn't have to wait for them. */
export const createUploadActions = ({ dispatcher, stores }: ActionContext, uploader: Uploader) => {
  const getUploads = (channelId: string) => stores.uploads.getState().uploads[channelId] ?? [];

  const change = (channelId: string, id: string, changes: Partial<Omit<DraftUpload, 'id'>>) => {
    dispatcher.dispatch('UPLOAD_CHANGE', { channelId, id, change: changes });
  };

  const start = async (channelId: string, { id, file }: DraftUpload) => {
    const upload = uploader.get(channelId, file);

    const stopWatching = upload.watch(() => {
      change(channelId, id, { progress: upload.getSent() / Math.max(1, file.file.size) });
    });

    try {
      await upload.run();
      change(channelId, id, { status: 'done', progress: 1 });
    } catch (error) {
      change(channelId, id, { status: 'failed', error: toSendError(error) });
    } finally {
      stopWatching();
    }
  };

  const remove = (channelId: string, ids: string[]) => {
    dispatcher.dispatch('UPLOADS_REMOVE', { channelId, ids });
  };

  return {
    /** Throws an `UploadError` when they're too large or too many. */
    add: (channelId: string, files: OutgoingFile[]) => {
      const added = files.map((file): DraftUpload => {
        const id = crypto.randomUUID();

        return { id, file: { ...file, uploadId: id }, status: 'uploading', progress: 0 };
      });

      uploader.assertFits(
        channelId,
        [...getUploads(channelId), ...added].map(({ file }) => file),
      );

      dispatcher.dispatch('UPLOADS_ADD', { channelId, uploads: added });
      added.forEach((upload) => void start(channelId, upload));
    },

    /** The name, the description and whether it's a spoiler can change while it uploads. */
    edit: (channelId: string, id: string, details: Partial<Omit<OutgoingFile, 'file' | 'uploadId'>>) => {
      const upload = getUploads(channelId).find((other) => other.id === id);

      if (upload) {
        change(channelId, id, { file: { ...upload.file, ...details } });
      }
    },

    retry: (channelId: string, id: string) => {
      const upload = getUploads(channelId).find((other) => other.id === id);

      if (upload?.status === 'failed') {
        change(channelId, id, { status: 'uploading', error: undefined });
        void start(channelId, upload);
      }
    },

    remove: (channelId: string, id: string) => {
      remove(channelId, [id]);
      uploader.cancel([id]);
    },

    /** Removes the files from the input and returns them for `messages.send`. They go on uploading. */
    take: (channelId: string) => {
      const uploads = getUploads(channelId);

      remove(
        channelId,
        uploads.map(({ id }) => id),
      );

      return uploads.map(({ file }) => file);
    },
  };
};
