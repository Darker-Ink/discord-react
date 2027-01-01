import { ErrorCode, HOUR, Routes, SECOND } from '@core/constants';
import { getRetryDelay, wait, waitUntilOnline } from '@core/lib';
import { APIError, type Rest } from '@core/rest';
import { putFile } from './putFile';
import { UploadError } from './uploadError';

const CONTENT_TYPE = 'application/octet-stream';

const MAX_ATTEMPTS = 13;

const RETRY_DELAYS = { first: SECOND, longest: 5 * SECOND };

/** The address for an upload stops working some time after this. */
const TARGET_LIFETIME = 12 * HOUR;

interface UploadTarget {
  upload_url: string;
  upload_filename: string;
}

export interface UploadOptions {
  rest: Rest;
  channelId: string;
  file: File;
}

const isOk = (status: number) => status === 200 || status === 201;

/** Anything that isn't an answer is a lost connection. */
const canRetry = (error: unknown) => {
  if (error instanceof APIError) {
    return error.status >= 500 || error.status === 429;
  }

  return !(error instanceof UploadError);
};

/** `bytes=0-999` is the first 1000 bytes. */
const getReceivedSize = (range: string | null) => Number(/^bytes=\d+-(\d+)/.exec(range ?? '')?.[1] ?? -1) + 1;

/** Puts one file where Discord takes it from when the message is sent. After a lost connection it goes on from there. */
export const createUpload = ({ rest, channelId, file }: UploadOptions) => {
  let target: (UploadTarget & { createdAt: number }) | null = null;
  let running: Promise<string> | null = null;
  let controller = new AbortController();
  let sent = 0;
  let isDone = false;

  const watchers = new Set<() => void>();

  const setSent = (bytes: number) => {
    sent = Math.min(bytes, file.size);
    watchers.forEach((notify) => notify());
  };

  const requestTarget = async (signal: AbortSignal) => {
    const { attachments } = await rest.post<{ attachments: UploadTarget[] }>(Routes.messages.attachments(channelId), {
      signal,
      waitsForRateLimits: true,
      body: {
        files: [
          { id: '0', filename: file.name, file_size: file.size, is_clip: false, original_content_type: file.type },
        ],
      },
    });

    return { ...attachments[0], createdAt: Date.now() };
  };

  /** How much the storage got before the connection was lost. */
  const getStart = async (url: string, signal: AbortSignal) => {
    const { status, range } = await putFile(url, { signal, headers: { 'Content-Range': 'bytes */*' } });

    return isOk(status) ? file.size : getReceivedSize(range);
  };

  const send = async (url: string, start: number, signal: AbortSignal) => {
    const { size } = file;

    setSent(start);

    if (start === size) {
      return;
    }

    const { status } = await putFile(url, {
      signal,
      body: start === 0 ? file : file.slice(start),
      headers: {
        'Content-Type': CONTENT_TYPE,
        ...(start > 0 && { 'Content-Range': `bytes ${start}-${size - 1}/${size}` }),
      },
      onSent: (bytes) => setSent(start + bytes),
    });

    if (!isOk(status)) {
      throw status >= 500 || status === 429
        ? new Error(`The storage answered ${status}`)
        : new UploadError(`${file.name} couldn't be uploaded (${status})`, 0);
    }
  };

  const attempt = async (signal: AbortSignal) => {
    if (target && Date.now() - target.createdAt < TARGET_LIFETIME) {
      await send(target.upload_url, await getStart(target.upload_url, signal), signal);
    } else {
      target = await requestTarget(signal);
      await send(target.upload_url, 0, signal);
    }

    return target.upload_filename;
  };

  const run = async (signal: AbortSignal, retries = 0): Promise<string> => {
    try {
      const name = await attempt(signal);

      isDone = true;

      return name;
    } catch (error) {
      if (signal.aborted || !canRetry(error) || retries + 1 >= MAX_ATTEMPTS) {
        throw error;
      }

      await wait(getRetryDelay(retries, RETRY_DELAYS), signal);
      await waitUntilOnline(signal);
      signal.throwIfAborted();

      return run(signal, retries + 1);
    }
  };

  return {
    /** Starts it, or continues after it failed. Resolves with the name that goes in the message. */
    run: () => {
      if (file.size === 0) {
        return Promise.reject(new UploadError(`${file.name} is empty`, ErrorCode.EmptyFile));
      }

      if (isDone && target) {
        return Promise.resolve(target.upload_filename);
      }

      running ??= run(controller.signal).finally(() => {
        running = null;
      });

      return running;
    },

    /** Also removes the file from Discord when it's there already. */
    cancel: () => {
      controller.abort();
      controller = new AbortController();

      if (isDone && target) {
        rest.delete(Routes.messages.attachment(target.upload_filename)).catch(() => undefined);
      }

      target = null;
      isDone = false;
      sent = 0;
    },

    /** In bytes. */
    getSent: () => sent,

    /** Calls `notify` when more was sent. Returns a function that stops it. */
    watch: (notify: () => void) => {
      watchers.add(notify);

      return () => {
        watchers.delete(notify);
      };
    },
  };
};

export type Upload = ReturnType<typeof createUpload>;
