import type { Channel } from '@discord-react/core';
import { formatNameOf, nameChannel } from '@/shared/lib/channelNames';
import { useClientStore } from './useClientStore';
import { useRecipients } from './useRecipients';

/** The name without a `#` or `@`. DMs have the name of the other person, or the nickname the user gave them. */
export const useChannelName = (channel: Channel) => {
  const users = useRecipients(channel);

  const nickname = useClientStore('relationships', ({ relationships }) => {
    return relationships[channel.recipient_ids?.[0] ?? '']?.nickname;
  });

  return nameChannel(channel, { users, nickname });
};

/** The name as it's written in text: `#general`, `@Alice` or `"My thread"`. */
export const useFormattedChannelName = (channel: Channel) => formatNameOf(channel, useChannelName(channel));
