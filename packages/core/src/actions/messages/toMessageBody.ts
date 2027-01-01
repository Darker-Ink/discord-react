import { AllowedMentionsTypes } from 'discord-api-types/v10';
import type { OutgoingAttachment } from '@core/actions/uploads';
import { HOUR, MessageFlags, MessageType, ReferenceType, SILENT_PREFIX } from '@core/constants';
import { createSnowflake } from '@core/lib';
import type { Message, OutgoingMessage, OutgoingPoll, User } from '@core/types';

const SILENT = /^@silent(\s|$)/;

/** Everyone, except the one who wrote the message that the reply is for. */
export const NO_REPLY_MENTION = { parse: Object.values(AllowedMentionsTypes), replied_user: false };

/** Takes `@silent` off the front of the text. */
export const parseSilent = (content: string) => {
  return SILENT.test(content)
    ? { content: content.slice(SILENT_PREFIX.length).trim(), isSilent: true }
    : { content, isSilent: false };
};

export const isEmpty = ({ content, files = [], stickers = [], poll, sharedTheme, activity }: OutgoingMessage) => {
  const hasMore = files.length > 0 || stickers.length > 0 || poll || sharedTheme || activity;

  return parseSilent(content).content === '' && !hasMore;
};

const getFlags = (outgoing: OutgoingMessage) => {
  const isSilent = outgoing.isSilent || parseSilent(outgoing.content).isSilent;

  return (
    (isSilent ? MessageFlags.SuppressNotifications : 0) | (outgoing.isVoiceMessage ? MessageFlags.IsVoiceMessage : 0)
  );
};

const toPoll = ({ duration, answers, ...poll }: OutgoingPoll): Message['poll'] => ({
  ...poll,
  answers: answers.map((answer, index) => ({ ...answer, answer_id: index + 1 })) as NonNullable<
    Message['poll']
  >['answers'],
  expiry: new Date(Date.now() + duration * HOUR).toISOString(),
});

/** The message as it's shown until Discord has it. */
export const createPendingMessage = (
  channelId: string,
  guildId: string | undefined,
  author: User,
  outgoing: OutgoingMessage,
): Message => {
  const { reply, files = [], stickers, poll, sharedTheme, activity } = outgoing;
  const nonce = createSnowflake();

  return {
    id: nonce,
    nonce,
    channel_id: channelId,
    author,
    content: parseSilent(outgoing.content).content,
    type: reply ? MessageType.Reply : MessageType.Default,
    flags: getFlags(outgoing),
    timestamp: new Date().toISOString(),
    edited_timestamp: null,
    tts: outgoing.isTts ?? false,
    pinned: false,
    mention_everyone: false,
    mentions: reply?.mention ? [reply.message.author] : [],
    mention_roles: [],
    attachments: [],
    embeds: [],
    components: [],
    sticker_items: stickers,
    poll: poll && toPoll(poll),
    shared_client_theme: sharedTheme,
    activity: activity && { type: activity.type, party_id: activity.party_id },
    sendState: 'sending',
    ...(files.length > 0 && { upload: { files, progress: 0 } }),
    ...(reply && {
      message_reference: {
        type: ReferenceType.Default,
        guild_id: guildId,
        channel_id: channelId,
        message_id: reply.message.id,
      },
      referenced_message: reply.message,
    }),
  };
};

export const toMessageBody = (
  { nonce, content, tts, flags, message_reference: reference }: Message,
  { reply, stickers, poll, sharedTheme, activity }: OutgoingMessage,
  attachments: OutgoingAttachment[],
) => ({
  // The web client sends this with every message.
  mobile_network_type: 'unknown',
  content,
  nonce,
  tts,
  flags,
  message_reference: reference,
  allowed_mentions: reply && !reply.mention ? NO_REPLY_MENTION : undefined,
  sticker_ids: stickers?.map(({ id }) => id),
  poll,
  shared_client_theme: sharedTheme,
  activity,
  attachments: attachments.length > 0 ? attachments : undefined,
});
