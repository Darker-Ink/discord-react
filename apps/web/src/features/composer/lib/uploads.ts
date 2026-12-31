import { getFileLimit, omit } from '@discord-react/core';
import { createCommandOptionUpload, type CommandOptionUpload } from 'discord-mana';
import { createStore } from 'zustand/vanilla';
import { filesTooBig, tooManyFiles } from './uploadAlerts';
import { client } from '@/shared/lib/client';

const MAX_FILES = 10;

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

export const addUploads = (channelId: string, files: File[]) => {
  const current = uploadStore.getState()[channelId] ?? [];
  const limit = getLimit(channelId);

  if (files.some(({ size }) => size > limit)) {
    void filesTooBig.open({ limit });

    return;
  }

  if (current.length + files.length > MAX_FILES) {
    void tooManyFiles.open({ limit: MAX_FILES });

    return;
  }

  setUploads(channelId, [...current, ...files.map((file) => createCommandOptionUpload(crypto.randomUUID(), file))]);
};

export const toggleSpoiler = (channelId: string, id: string) => {
  const uploads = uploadStore.getState()[channelId] ?? [];

  setUploads(
    channelId,
    uploads.map((upload) => (upload.id === id ? { ...upload, spoiler: !upload.spoiler } : upload)),
  );
};

/** Discord knows from its name that a file is a spoiler. */
export const toFile = ({ file, spoiler }: CommandOptionUpload) => {
  return spoiler ? new File([file], `SPOILER_${file.name}`, { type: file.type }) : file;
};

export const removeUpload = (channelId: string, id: string) => {
  setUploads(
    channelId,
    (uploadStore.getState()[channelId] ?? []).filter((upload) => upload.id !== id),
  );
};

export const clearUploads = (channelId: string) => setUploads(channelId, []);

client.subscribe('LOGOUT', () => uploadStore.setState({}, true));
