import { Routes } from '@core/constants';
import type { createRest } from '@core/rest';
import type { OutgoingFile } from '@core/types';

interface UploadTarget {
  id: string | number;
  upload_url: string;
  upload_filename: string;
}

export interface UploadedFile {
  id: string;
  filename: string;
  uploaded_filename: string;
  description?: string;
  is_spoiler?: boolean;
}

const CONTENT_TYPE = 'application/octet-stream';

/** `fetch` doesn't tell how much was sent. */
const putFile = (url: string, file: File, onSent: (bytes: number) => void) => {
  return new Promise<void>((resolve, reject) => {
    const request = new XMLHttpRequest();

    request.open('PUT', url);
    request.setRequestHeader('Content-Type', CONTENT_TYPE);
    request.upload.onprogress = ({ loaded }) => onSent(loaded);
    request.onerror = () => reject(new Error(`${file.name} couldn't be uploaded`));

    request.onload = () => {
      if (request.status >= 200 && request.status < 300) {
        resolve();
      } else {
        reject(new Error(`${file.name} couldn't be uploaded (${request.status})`));
      }
    };

    request.send(file);
  });
};

/** Puts the files where Discord takes them from when the message is sent. `onProgress` gets 0 to 1. */
export const uploadFiles = async (
  rest: ReturnType<typeof createRest>,
  channelId: string,
  files: OutgoingFile[],
  onProgress: (progress: number) => void,
): Promise<UploadedFile[]> => {
  const total = files.reduce((sum, { file: { size } }) => sum + size, 0);
  const sent = files.map(() => 0);

  const { attachments } = await rest.post<{ attachments: UploadTarget[] }>(Routes.messages.attachments(channelId), {
    body: {
      files: files.map(({ file: { name, size } }, index) => ({ id: String(index), filename: name, file_size: size })),
    },
  });

  return Promise.all(
    files.map(async ({ file, description, isSpoiler }, index) => {
      const target = attachments.find(({ id }) => String(id) === String(index));

      if (!target) {
        throw new Error(`Discord didn't take ${file.name}`);
      }

      await putFile(target.upload_url, file, (bytes) => {
        sent[index] = bytes;
        onProgress(total === 0 ? 1 : sent.reduce((sum, value) => sum + value, 0) / total);
      });

      return {
        id: String(index),
        filename: file.name,
        uploaded_filename: target.upload_filename,
        ...(description && { description }),
        ...(isSpoiler && { is_spoiler: true }),
      };
    }),
  );
};
