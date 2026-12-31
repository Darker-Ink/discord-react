import type { Message } from '@discord-react/core';
import type { APIMessage } from 'discord-mana';
import { client } from '@/shared/lib/client';

/** A message from the stores the way the modals take it, with its server and what that server knows of the author. */
export const toModalMessage = (message: Message): APIMessage => {
  const { channels, members } = client.stores;
  const guildId = channels.getState().channels[message.channel_id]?.guild_id;
  const member = members.getState().members[guildId ?? '']?.[message.author.id];

  // Both have Discord's types, only not the same version of them.
  return { ...message, guild_id: guildId, member: member ?? message.member } as APIMessage;
};
