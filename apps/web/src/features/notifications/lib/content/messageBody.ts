import { ChannelType, MessageFlags, MessageType, type Channel, type Message } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { MessageActivityType, MessageReferenceType } from 'discord-api-types/v10';
import { isSystemMessage, parseTimestamp, type TimestampFormat } from 'discord-mana';
import { toPlainText } from '@/shared/lib/toPlainText';
import { getName } from './getName';
import { getSystemText } from './systemText';
import { wrapName } from './wrapName';

const TIMESTAMP = /<t:(-?\d+)(?::([tTdDfFsSR]))?>/g;
const SPOILER = /\|\|[\s\S]+?\|\|/g;

/** The text of a message without what's hidden in it. */
const getText = (content: string, { guild_id: guildId }: Channel) => {
  return toPlainText(content, { guildId, wrapName })
    .replace(SPOILER, () => `<${intl.string(t.SPOILER).toLowerCase()}>`)
    .replace(TIMESTAMP, (text: string, time: string, format?: TimestampFormat) => {
      return parseTimestamp(time, format)?.formatted ?? text;
    });
};

const INVITES = {
  guild: t.NOTIFICATION_MESSAGE_CREATE_GUILD_ACTIVITY_JOIN,
  group: t.NOTIFICATION_MESSAGE_CREATE_GROUP_DM_ACTIVITY_JOIN,
  dm: t.NOTIFICATION_MESSAGE_CREATE_DM_ACTIVITY_JOIN,
};

const LISTENING_INVITES = {
  guild: t.NOTIFICATION_MESSAGE_CREATE_GUILD_ACTIVITY_LISTEN,
  group: t.NOTIFICATION_MESSAGE_CREATE_GROUP_DM_ACTIVITY_LISTEN,
  dm: t.NOTIFICATION_MESSAGE_CREATE_DM_ACTIVITY_LISTEN,
};

const getPlace = ({ type }: Channel) => {
  switch (type) {
    case ChannelType.DM:
      return 'dm';

    case ChannelType.GroupDM:
      return 'group';

    default:
      return 'guild';
  }
};

const describeActivity = ({ activity, application, author }: Message, channel: Channel) => {
  const user = getName(author, channel);
  const place = getPlace(channel);

  if (activity?.type === MessageActivityType.Listen) {
    return intl.formatToPlainString(LISTENING_INVITES[place], { user });
  }

  if (!application) {
    return null;
  }

  switch (activity?.type) {
    case MessageActivityType.Join:
      return intl.formatToPlainString(INVITES[place], { user, game: application.name });

    case MessageActivityType.JoinRequest:
      return intl.formatToPlainString(t.NOTIFICATION_MESSAGE_CREATE_DM_ACTIVITY_JOIN_REQUEST, {
        user,
        game: application.name,
      });

    default:
      return null;
  }
};

const describePollResult = ({ embeds }: Message) => {
  const question = embeds[0]?.fields?.find(({ name }) => name === 'poll_question_text')?.value ?? '';

  return intl.formatToPlainString(t.POLL_RESULTS_NOTIFICATION, { question });
};

const getFilename = ({ title, filename }: Message['attachments'][number]) => {
  const extension = /\.[^.]*$/.exec(filename)?.[0] ?? '';

  return title ? title + extension : filename;
};

/** For a message without text. */
const describeExtras = ({ embeds, attachments, flags = 0 }: Message) => {
  const [embed] = embeds;
  const [file] = attachments;
  const [field] = embed?.fields ?? [];

  if (embed?.title || embed?.description) {
    return [embed.title, embed.description].filter(Boolean).join(' ');
  }

  if (field) {
    return `${field.name} ${field.value}`;
  }

  if (flags & MessageFlags.IsVoiceMessage) {
    return intl.string(t.VOICE_MESSAGES_SENT_NOTIFICATION);
  }

  return file ? intl.formatToPlainString(t.NOTIFICATION_BODY_ATTACHMENT, { filename: getFilename(file) }) : '';
};

/** What a message says. Null for one that nobody needs to hear about. */
export const getMessageBody = (message: Message, channel: Channel) => {
  const { type, message_reference: reference, activity, sticker_items: stickers, poll } = message;
  const text = isSystemMessage(message) ? getSystemText(message, channel) : message.content;
  const sticker = stickers?.[0];

  if (text === null) {
    return null;
  }

  if (reference?.type === MessageReferenceType.Forward) {
    return intl.string(t.MESSAGE_FORWARDED_NOTIFICATION_BODY);
  }

  if (activity) {
    return describeActivity(message, channel) ?? '';
  }

  if (sticker) {
    return intl.formatToPlainString(t.STICKER_NOTIFICATION_BODY, { stickerName: sticker.name });
  }

  if (poll) {
    return intl.formatToPlainString(t.POLL_SENT_NOTIFICATION, { question: poll.question.text });
  }

  if (type === MessageType.PollResult) {
    return describePollResult(message);
  }

  return getText(text, channel) || describeExtras(message);
};
