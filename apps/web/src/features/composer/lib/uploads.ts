import { ErrorCode, getFileLimit, omit, type OutgoingFile } from '@discord-react/core';
import { RESTJSONErrorCodes } from 'discord-api-types/v10';
import { createCommandOptionUpload, type CommandOptionUpload } from 'discord-mana';
import { createStore } from 'zustand/vanilla';
import { messageModals } from '@/features/message-modals';
import { clearOnLogout } from '@/shared/lib/clearOnLogout';
import { client } from '@/shared/lib/client';

const SPOILER_PREFIX = 'SPOILER_';

const MAX_FILES = 10;
const MAX_TOTAL_SIZE = 500 * 1024 * 1024;

const { RequestEntityTooLarge: FILE_TOO_LARGE, MaximumNumberOfAttachmentsInAMessageReached: TOO_MANY_FILES } =
  RESTJSONErrorCodes;

const THREAD_SUFFIX = ':thread';

/** For the first message of a thread that the user is making in a channel, in place of the channel's id. */
export const getThreadUploadsId = (channelId: string) => `${channelId}${THREAD_SUFFIX}`;

/** Channel id to the files that go with the next message. They're gone after a reload, unlike the text. */
export const uploadStore = createStore<Record<string, CommandOptionUpload[]>>()(() => ({}));

const setUploads = (channelId: string, uploads: CommandOptionUpload[]) => {
  const others = omit(uploadStore.getState(), channelId);

  uploadStore.setState(uploads.length === 0 ? others : { ...others, [channelId]: uploads }, true);
};

const getLimit = (channelId: string) => {
  const { channels, guilds, currentUser } = client.stores;
  const guildId = channels.getState().channels[channelId.replace(THREAD_SUFFIX, '')]?.guild_id ?? '';

  return getFileLimit(currentUser.getState().user, guilds.getState().guilds[guildId]);
};

const showProblem = (channelId: string, code: number) => {
  void messageModals.uploadFailed.open({ code, maxFileSize: getLimit(channelId) });
};

/** Says what's wrong with files that can't go in one message. Returns whether there was something. */
const explainProblem = (channelId: string, files: File[], fileCount: number) => {
  const limit = getLimit(channelId);

  if (files.some(({ size }) => size === 0)) {
    showProblem(channelId, ErrorCode.EmptyFile);
  } else if (files.some(({ size }) => size > limit)) {
    showProblem(channelId, FILE_TOO_LARGE);
  } else if (files.reduce((sum, { size }) => sum + size, 0) > MAX_TOTAL_SIZE) {
    void messageModals.uploadsTooLarge.open({ maxSize: MAX_TOTAL_SIZE });
  } else if (fileCount > MAX_FILES) {
    showProblem(channelId, TOO_MANY_FILES);
  } else {
    return false;
  }

  return true;
};

export const addUploads = (channelId: string, files: File[]) => {
  const current = uploadStore.getState()[channelId] ?? [];

  if (files.length === 0 || explainProblem(channelId, files, current.length + files.length)) {
    return;
  }

  setUploads(channelId, [...current, ...files.map((file) => createCommandOptionUpload(crypto.randomUUID(), file))]);
};

/** Sends files as their own message. What's in the input stays there. */
export const sendFiles = (channelId: string, files: File[]) => {
  if (!explainProblem(channelId, files, files.length)) {
    client.messages.send(channelId, { content: '', files: files.map((file) => ({ file })) });
  }
};

/** The server's boosts, and with them the limit, can be gone by the time the message is sent. */
export const explainUploadProblem = (channelId: string, uploads: CommandOptionUpload[]) => {
  return explainProblem(
    channelId,
    uploads.map(({ file }) => file),
    uploads.length,
  );
};

/** For text that's too long for a message. */
export const uploadAsFile = (channelId: string, text: string) => {
  addUploads(channelId, [new File([text], 'message.txt', { type: 'text/plain' })]);
};

type UploadChange = (upload: CommandOptionUpload) => Partial<CommandOptionUpload>;

const updateUpload = (channelId: string, id: string, change: UploadChange) => {
  const uploads = uploadStore.getState()[channelId] ?? [];

  setUploads(
    channelId,
    uploads.map((upload) => (upload.id === id ? { ...upload, ...change(upload) } : upload)),
  );
};

export const toggleSpoiler = (channelId: string, id: string) => {
  updateUpload(channelId, id, ({ spoiler }) => ({ spoiler: !spoiler }));
};

/** Asks for the name, the description and whether it's a spoiler. */
export const modifyUpload = (channelId: string, id: string) => {
  const upload = uploadStore.getState()[channelId]?.find((candidate) => candidate.id === id);

  if (!upload) {
    return;
  }

  const { file, filename, description, isImage, isVideo, spoiler } = upload;

  void messageModals.editAttachment.open({
    attachment: {
      file,
      filename,
      type: isImage ? 'image' : isVideo ? 'video' : 'file',
      description: description ?? '',
      isSpoiler: spoiler,
    },

    onSave: (details) => {
      updateUpload(channelId, id, () => ({
        filename: details.filename,
        description: details.description || null,
        spoiler: details.isSpoiler,
      }));
    },
  });
};

/** Older clients only know from the name that a file is a spoiler. */
export const toOutgoingFile = ({ file, filename, description, spoiler }: CommandOptionUpload): OutgoingFile => {
  const name = spoiler && !filename.startsWith(SPOILER_PREFIX) ? `${SPOILER_PREFIX}${filename}` : filename;

  return {
    file: name === file.name ? file : new File([file], name, { type: file.type }),
    description,
    isSpoiler: spoiler,
  };
};

export const removeUpload = (channelId: string, id: string) => {
  setUploads(
    channelId,
    (uploadStore.getState()[channelId] ?? []).filter((upload) => upload.id !== id),
  );
};

export const clearUploads = (channelId: string) => setUploads(channelId, []);

clearOnLogout(uploadStore);
