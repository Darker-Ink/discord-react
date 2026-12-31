import type { Message } from '@discord-react/core';

const MENTION = /<(@!?|#)(\d+)>/g;

export interface MentionedIds {
  users: string[];
  channels: string[];
}

const getIds = (text: string, isWanted: (kind: string) => boolean) => {
  return [...text.matchAll(MENTION)].filter(([, kind]) => isWanted(kind)).map(([, , id]) => id);
};

/** Everyone and every channel that a message shows, in its text, embeds, reply and so on. */
export const getMentionedIds = (message: Message): MentionedIds => {
  const { author, mentions, interaction_metadata: interaction, referenced_message: replied } = message;

  const text = JSON.stringify([
    message.content,
    message.embeds,
    message.components,
    message.message_snapshots,
    replied?.content,
  ]);

  const users = [
    author.id,
    ...mentions.map(({ id }) => id),
    ...getIds(text, (kind) => kind !== '#'),
    ...(replied ? [replied.author.id] : []),
    ...(interaction ? [interaction.user.id] : []),
  ];

  const channels = getIds(text, (kind) => kind === '#');

  if (message.message_reference) {
    channels.push(message.message_reference.channel_id);
  }

  return { users: [...new Set(users)], channels: [...new Set(channels)] };
};
