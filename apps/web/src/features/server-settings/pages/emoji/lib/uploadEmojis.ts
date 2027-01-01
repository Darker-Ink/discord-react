import { APIError, ErrorCode, ExpressionLimits, HttpStatus } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { showToast } from 'discord-mana';
import { messageModals } from '@/features/message-modals';
import type { FailedFile } from '@/features/message-modals/components/FilesFailedModal';
import { getFileEmojiName, shrinkEmoji } from '@/features/server-settings/lib/emojiImage';
import { getEmojiServers } from '@/features/server-settings/lib/emojiServers';
import { serverSettingsModals } from '@/features/server-settings/modals';
import { client } from '@/shared/lib/client';
import { readDataUri } from '@/shared/lib/readDataUri';

type Reason = FailedFile['reason'];

/** These may move, and only a still picture can be made smaller. */
const MOVING_TYPES = ['image/gif', 'image/webp', 'image/avif'];

const REASONS: Partial<Record<number, Reason>> = {
  [ErrorCode.TooManyEmojis]: 'tooManyEmoji',
  [ErrorCode.TooManyAnimatedEmojis]: 'tooManyAnimatedEmoji',
  [ErrorCode.UploadTooLarge]: 'tooBig',
  [ErrorCode.CannotResizeImage]: 'animated',
};

const getReason = (error: unknown): Reason | undefined => {
  if (!(error instanceof APIError)) {
    return undefined;
  }

  return error.status === HttpStatus.TooManyRequests ? 'rateLimited' : REASONS[error.code];
};

const isImage = async (dataUri: string) => {
  const image = new Image();

  image.src = dataUri;

  return image.decode().then(
    () => true,
    () => false,
  );
};

/** Uploads a file as it is, with its own name. Gives the reason when that doesn't work. */
const uploadEmoji = async (guildId: string, file: File, dataUri: string): Promise<Reason | undefined> => {
  const isBig = file.size > ExpressionLimits.EmojiFile;

  if (isBig && MOVING_TYPES.includes(file.type)) {
    return 'tooBig';
  }

  try {
    await client.expressions.createEmoji(guildId, {
      name: getFileEmojiName(file),
      image: isBig ? await shrinkEmoji(file) : dataUri,
    });

    showToast({ text: intl.string(t.EMOJI_UPLOAD_SUCCESS), variant: 'success' });

    return undefined;
  } catch (error) {
    return getReason(error);
  }
};

const openEditor = async (guildId: string | null, file: File) => {
  await serverSettingsModals.emoji.open({ image: file, guildId, servers: getEmojiServers() });

  return undefined;
};

const handleFiles = async (files: File[], handle: (file: File, dataUri: string) => Promise<Reason | undefined>) => {
  const failed: FailedFile[] = [];

  for (const file of files) {
    const dataUri = await readDataUri(file).catch(() => '');
    const reason = (await isImage(dataUri)) ? await handle(file, dataUri) : 'wrongType';

    if (reason) {
      failed.push({ name: file.name, reason });
    }
  }

  if (failed.length > 0) {
    void messageModals.filesFailed.open({ files: failed });
  }
};

/** Opens the editor for images that were picked. */
export const editEmojiFiles = (guildId: string | null, files: File[]) => {
  void messageModals.preparingFiles.open({
    prepare: () => handleFiles(files, (file) => openEditor(guildId, file)),
  });
};

/** Uploads images right away, without the editor. */
export const uploadEmojiFiles = (guildId: string, files: File[]) => {
  void messageModals.preparingFiles.open({
    prepare: () => handleFiles(files, (file, dataUri) => uploadEmoji(guildId, file, dataUri)),
  });
};
