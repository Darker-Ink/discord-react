import { ChannelType, isPrivateChannel, isThread, type Channel } from '@discord-react/core';
import { getPrivateChannelName } from '@/shared/lib/names';
import { useClientStore } from './useClientStore';
import { useRecipients } from './useRecipients';

/** The name without a `#` or `@`. DMs have the name of the other person, or the nickname the user gave them. */
export const useChannelName = (channel: Channel) => {
  const recipients = useRecipients(channel);

  const nickname = useClientStore('relationships', ({ relationships }) => {
    return channel.type === ChannelType.DM ? relationships[channel.recipient_ids?.[0] ?? '']?.nickname : null;
  });

  if (nickname) {
    return nickname;
  }

  return isPrivateChannel(channel) ? getPrivateChannelName(channel, recipients) : (channel.name ?? '');
};

const HASH_TYPES = new Set<ChannelType>([
  ChannelType.GuildText,
  ChannelType.GuildAnnouncement,
  ChannelType.GuildForum,
  ChannelType.GuildMedia,
]);

/** The name as it's written in text: `#general`, `@Alice` or `"My thread"`. */
export const useFormattedChannelName = (channel: Channel) => {
  const name = useChannelName(channel);

  if (isThread(channel)) {
    return `"${name}"`;
  }

  if (HASH_TYPES.has(channel.type)) {
    return `#${name}`;
  }

  return channel.type === ChannelType.DM ? `@${name}` : name;
};
