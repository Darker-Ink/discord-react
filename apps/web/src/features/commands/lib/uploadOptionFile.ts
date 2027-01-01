import { client } from '@/shared/lib/client';

/** Files of commands have a list of their own, apart from the ones of the next message. */
export const getOptionUploadsId = (channelId: string) => `${channelId}:command`;

/** Starts to upload a file for a command right away. One that's too large waits, and sending says what's wrong. */
export const uploadOptionFile = (channelId: string, file: File) => {
  const listId = getOptionUploadsId(channelId);

  try {
    client.uploads.add(listId, [{ file }], channelId);
  } catch {
    return null;
  }

  const id = client.stores.uploads.getState().uploads[listId]?.at(-1)?.id;

  return id ? { id, cancel: () => client.uploads.remove(listId, id) } : null;
};
