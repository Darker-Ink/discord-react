import { UserFlags } from 'discord-api-types/v10';
import { createSnowflake, MessageFlags, MessageType, type Message, type User } from '@discord-react/core';
import { client } from '@/shared/lib/client';

export { default as CLYDE_AVATAR } from '@/shared/assets/clyde.png';

export const CLYDE_ID = '1';

const CLYDE = {
  id: CLYDE_ID,
  username: 'Clyde',
  discriminator: '0000',
  avatar: 'clyde',
  bot: true,
  public_flags: UserFlags.VerifiedBot,
} as User;

/** Says something in a channel that only the user sees, until they dismiss it. */
export const sayAsClyde = (channelId: string, content: string) => {
  const message: Message = {
    id: createSnowflake(),
    channel_id: channelId,
    author: CLYDE,
    content,
    type: MessageType.Default,
    flags: MessageFlags.Ephemeral,
    timestamp: new Date().toISOString(),
    edited_timestamp: null,
    tts: false,
    pinned: false,
    mention_everyone: false,
    mentions: [],
    mention_roles: [],
    attachments: [],
    embeds: [],
  };

  client.messages.addLocal(message);
};
