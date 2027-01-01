import {
  ErrorCode,
  getFileLimit,
  MAX_ATTACHMENTS,
  MAX_ATTACHMENTS_SIZE,
  type DraftUpload,
  type OutgoingFile,
} from '@discord/core';
import { createCommandOptionUpload, type CommandOptionUpload } from 'discord-mana';
import { messageModals } from '@/features/message-modals';
import { client } from '@/shared/lib/client';

const SPOILER_PREFIX = 'SPOILER_';

const THREAD_SUFFIX = ':thread';

/** For the first message of a thread that the user is making in a channel, in place of the channel's id. */
export const getThreadUploadsId = (channelId: string) => `${channelId}${THREAD_SUFFIX}`;

const getChannelId = (listId: string) => listId.replace(THREAD_SUFFIX, '');

/** The files that go with the next message. They're gone after a reload, unlike the text. */
export const getUploads = (listId: string) => client.stores.uploads.getState().uploads[listId] ?? [];

const getLimit = (channelId: string) => {
  const { channels, guilds, currentUser } = client.stores;
  const guildId = channels.getState().channels[getChannelId(channelId)]?.guild_id ?? '';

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
    showProblem(channelId, ErrorCode.FileTooLarge);
  } else if (files.reduce((sum, { size }) => sum + size, 0) > MAX_ATTACHMENTS_SIZE) {
    void messageModals.uploadsTooLarge.open({ maxSize: MAX_ATTACHMENTS_SIZE });
  } else if (fileCount > MAX_ATTACHMENTS) {
    showProblem(channelId, ErrorCode.TooManyAttachments);
  } else {
    return false;
  }

  return true;
};

export const addUploads = (channelId: string, files: File[]) => {
  if (files.length === 0 || explainProblem(channelId, files, getUploads(channelId).length + files.length)) {
    return;
  }

  client.uploads.add(
    channelId,
    files.map((file) => ({ file })),
    getChannelId(channelId),
  );
};

/** Sends files as their own message. What's in the input stays there. */
export const sendFiles = (channelId: string, files: File[]) => {
  if (!explainProblem(channelId, files, files.length)) {
    client.messages.send(channelId, { content: '', files: files.map((file) => ({ file })) });
  }
};

/** The server's boosts, and with them the limit, can be gone by the time the message is sent. */
export const explainUploadProblem = (channelId: string) => {
  const files = getUploads(channelId).map(({ file }) => file.file);

  return explainProblem(channelId, files, files.length);
};

/** For text that's too long for a message. */
export const uploadAsFile = (channelId: string, text: string) => {
  addUploads(channelId, [new File([text], 'message.txt', { type: 'text/plain' })]);
};

/** How the input shows a file. */
export const toShownUpload = ({ id, file }: DraftUpload): CommandOptionUpload => ({
  ...createCommandOptionUpload(id, file.file),
  filename: file.filename ?? file.file.name,
  description: file.description ?? null,
  spoiler: file.isSpoiler ?? false,
});

const findUpload = (channelId: string, id: string) => {
  const upload = getUploads(channelId).find((other) => other.id === id);

  return upload && toShownUpload(upload);
};

export const toggleSpoiler = (channelId: string, id: string) => {
  client.uploads.edit(channelId, id, { isSpoiler: !findUpload(channelId, id)?.spoiler });
};

/** Asks for the name, the description and whether it's a spoiler. */
export const modifyUpload = (channelId: string, id: string) => {
  const upload = findUpload(channelId, id);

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

    onSave: (details) => client.uploads.edit(channelId, id, details),
  });
};

/** The files for a message. Older clients only know from the name that one is a spoiler. */
export const getOutgoingFiles = (channelId: string): OutgoingFile[] => {
  return getUploads(channelId).map(({ file }) => {
    const { filename = file.file.name, isSpoiler } = file;
    const isMarked = !isSpoiler || filename.startsWith(SPOILER_PREFIX);

    return { ...file, filename: isMarked ? filename : `${SPOILER_PREFIX}${filename}` };
  });
};
