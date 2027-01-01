import { getSnowflakeTime, type Classification, type FlaggedMessage, type User } from '@discord/core';
import { AttachmentFlags, MessageType } from 'discord-api-types/v10';

export interface MediaSize {
  width: number;
  height: number;
}

const IMAGE = /\.(png|jpe?g|webp|gif|heic|heif|dng|avif)$/i;
const VIDEO = /\.(mp4|webm|mov)$/i;

const MAX_SIZE: MediaSize = { width: 372, height: 279 };

export const isImage = (filename: string) => IMAGE.test(filename);
export const isVideo = (filename: string) => VIDEO.test(filename);

/** The first message, without files that can't be shown. */
export const getFlaggedMessage = ({ flagged_content: [message] = [] }: Classification): FlaggedMessage | null => {
  if (message?.type !== 'message') {
    return null;
  }

  const attachments = message.attachments.filter(({ filename }) => isImage(filename) || isVideo(filename));

  return message.content || attachments.length > 0 ? { ...message, attachments } : null;
};

/** The message as it was in the chat, with everything in it hidden until it's clicked. */
export const toEvidence = ({ id, content, attachments }: FlaggedMessage, author: User, sizes: MediaSize[]) => ({
  id,
  content,
  author,

  // Discord shows the username here.
  member: { nick: author.username },
  channel_id: '',
  type: MessageType.Default,
  timestamp: new Date(getSnowflakeTime(id)).toISOString(),
  edited_timestamp: null,
  mentions: [],
  mention_roles: [],
  mention_everyone: false,
  embeds: [],
  pinned: false,
  tts: false,

  attachments: attachments.map((attachment, index) => ({
    id: String(index),
    size: 0,
    ...attachment,
    ...(sizes[index] ?? MAX_SIZE),
    proxy_url: attachment.url,
    flags: AttachmentFlags.IsSpoiler,
  })),
});
