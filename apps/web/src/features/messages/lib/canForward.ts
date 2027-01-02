import { ClientGuildFeature, hasGuildFeature, isPrivateChannel, Permissions, type Message } from '@discord/core';
import { MessageType, UndocumentedMessageType } from 'discord-mana';
import { client } from '@/shared/lib/client';
import { getPermissions } from '@/shared/lib/getPermissions';

const FORWARDABLE = new Set<number>([
  MessageType.Default,
  MessageType.Reply,
  MessageType.ChatInputCommand,
  MessageType.ContextMenuCommand,
  UndocumentedMessageType.MediaMentionMessage,
]);

/** Whether the message can be sent on to other places. Servers can turn that off. */
export const canForward = ({ type, poll, activity, call, channel_id: channelId }: Message) => {
  if (!FORWARDABLE.has(type) || poll || activity || call) {
    return false;
  }

  const { channels, guilds } = client.stores;
  const channel = channels.getState().channels[channelId];

  if (!channel || isPrivateChannel(channel)) {
    return true;
  }

  const guild = guilds.getState().guilds[channel.guild_id ?? ''];
  const isOff = guild !== undefined && hasGuildFeature(guild, ClientGuildFeature.ForwardingOff);

  return !isOff && getPermissions(channelId).can(Permissions.ReadMessageHistory);
};
