import { getFileLimit, omit, type OutgoingFile } from '@discord-react/core';
import { RESTJSONErrorCodes } from 'discord-api-types/v10';
import { createCommandOptionUpload, type CommandOptionUpload } from 'discord-mana';
import { createStore } from 'zustand/vanilla';
import { messageModals } from '@/features/message-modals';
import { client } from '@/shared/lib/client';

const SPOILER_PREFIX = 'SPOILER_';

const MAX_FILES = 10;

const { RequestEntityTooLarge: FILE_TOO_LARGE, MaximumNumberOfAttachmentsInAMessageReached: TOO_MANY_FILES } =
  RESTJSONErrorCodes;

/** Channel id to the files that go with the next message. They're gone after a reload, unlike the text. */
export const uploadStore = createStore<Record<string, CommandOptionUpload[]>>()(() => ({}));

const setUploads = (channelId: string, uploads: CommandOptionUpload[]) => {
  const others = omit(uploadStore.getState(), channelId);

  uploadStore.setState(uploads.length === 0 ? others : { ...others, [channelId]: uploads }, true);
};

const getLimit = (channelId: string) => {
  const { channels, guilds, currentUser } = client.stores;
  const guildId = channels.getState().channels[channelId]?.guild_id ?? '';

  return getFileLimit(currentUser.getState().user, guilds.getState().guilds[guildId]?.premium_tier);
};

/** Says what's wrong when they can't go in one message. `others` is how many are in it already. */
const checkFiles = (channelId: string, files: File[], others = 0) => {
  const limit = getLimit(channelId);

  if (files.some(({ size }) => size > limit)) {
    void messageModals.uploadFailed.open({ code: FILE_TOO_LARGE, maxFileSize: limit });

    return false;
  }

  if (others + files.length > MAX_FILES) {
    void messageModals.uploadFailed.open({ code: TOO_MANY_FILES, maxFileSize: limit });

    return false;
  }

  return true;
};

export const addUploads = (channelId: string, files: File[]) => {
  const current = uploadStore.getState()[channelId] ?? [];

  if (!checkFiles(channelId, files, current.length)) {
    return;
  }

  setUploads(channelId, [...current, ...files.map((file) => createCommandOptionUpload(crypto.randomUUID(), file))]);
};

/** Sends files as their own message. What's in the input stays there. */
export const sendFiles = (channelId: string, files: File[]) => {
  if (checkFiles(channelId, files)) {
    client.messages.send(channelId, { content: '', files: files.map((file) => ({ file })) });
  }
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

client.subscribe('LOGOUT', () => uploadStore.setState({}, true));
