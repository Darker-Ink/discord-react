import type { ActionContext } from '@core/actions/context';
import { ErrorCode, MAX_ATTACHMENTS, MAX_ATTACHMENTS_SIZE } from '@core/constants';
import { getFileLimit } from '@core/lib';
import type { OutgoingFile } from '@core/types';
import { createUpload, type Upload } from './createUpload';
import { UploadError } from './uploadError';

/** An entry of a message's `attachments`. */
export interface OutgoingAttachment {
  id: string;
  filename: string;
  uploaded_filename: string;
  original_content_type?: string;
  description?: string;
  is_spoiler?: true;
  is_thumbnail?: true;
  duration_secs?: number;
  waveform?: string;
}

const toAttachment = (file: OutgoingFile, index: number, uploadedFilename: string): OutgoingAttachment => ({
  id: String(index),
  filename: file.filename ?? file.file.name,
  uploaded_filename: uploadedFilename,
  original_content_type: file.file.type || undefined,
  description: file.description || undefined,
  is_spoiler: file.isSpoiler || undefined,
  is_thumbnail: file.isThumbnail || undefined,
  duration_secs: file.duration,
  waveform: file.waveform,
});

const getTotalSize = (files: OutgoingFile[]) => files.reduce((total, { file }) => total + file.size, 0);

/** Keeps the uploads of files between attaching them and sending them, and for another try when that fails. */
export const createUploader = ({ rest, dispatcher, stores }: ActionContext) => {
  const uploads = new Map<string, Upload>();

  const getLimit = (channelId: string) => {
    const guildId = stores.channels.getState().channels[channelId]?.guild_id;

    return getFileLimit(stores.currentUser.getState().user, stores.guilds.getState().guilds[guildId ?? '']);
  };

  const assertFits = (channelId: string, files: OutgoingFile[]) => {
    const limit = getLimit(channelId);
    const tooLarge = files.find(({ file }) => file.size > limit);

    if (tooLarge) {
      throw new UploadError(`${tooLarge.file.name} is too large`, ErrorCode.FileTooLarge);
    }

    if (files.length > MAX_ATTACHMENTS) {
      throw new UploadError(`A message can have ${MAX_ATTACHMENTS} files`, ErrorCode.TooManyAttachments);
    }

    if (getTotalSize(files) > MAX_ATTACHMENTS_SIZE) {
      throw new UploadError('The files are too large together', ErrorCode.TotalUploadSizeTooLarge);
    }
  };

  /** Every file has one upload, which starts when it's attached or else when it's sent. */
  const get = (channelId: string, { file, uploadId = crypto.randomUUID() }: OutgoingFile) => {
    const upload = uploads.get(uploadId) ?? createUpload({ rest, channelId, file });

    uploads.set(uploadId, upload);

    return upload;
  };

  const cancel = (ids: Iterable<string>) => {
    for (const id of ids) {
      uploads.get(id)?.cancel();
      uploads.delete(id);
    }
  };

  dispatcher.subscribe('LOGOUT', () => cancel([...uploads.keys()]));

  return {
    assertFits,
    get,

    /** Waits until all files are there. `onProgress` is called with 0 to 1. */
    finish: async (channelId: string, files: OutgoingFile[], onProgress: (progress: number) => void) => {
      assertFits(channelId, files);

      const total = Math.max(1, getTotalSize(files));
      const running = files.map((file) => get(channelId, file));

      const report = () => onProgress(running.reduce((sent, { getSent }) => sent + getSent(), 0) / total);
      const stopWatching = running.map(({ watch }) => watch(report));

      // Some can be done already.
      report();

      try {
        const names = await Promise.all(running.map(({ run }) => run()));

        return files.map((file, index) => toAttachment(file, index, names[index]));
      } finally {
        stopWatching.forEach((stop) => stop());
      }
    },

    /** For files that won't be sent. */
    cancel,

    /** For files that were sent. */
    forget: (ids: string[]) => ids.forEach((id) => uploads.delete(id)),
  };
};

export type Uploader = ReturnType<typeof createUploader>;
