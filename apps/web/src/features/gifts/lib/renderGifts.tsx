import type { Message } from '@discord/core';
import { GiftEmbed } from '@/features/gifts/components/embed/GiftEmbed';
import { getMessageGifts, isCustomGift } from './messageGifts';

/** The cards for the gift links in a message. */
export const renderGifts = (message: Message) => {
  const codes = getMessageGifts(message);

  return codes.length > 0
    ? codes.map((code) => (
        <GiftEmbed
          key={code}
          code={code}
          authorId={message.author?.id}
          channelId={message.channel_id}
          message={isCustomGift(message) ? message.content : undefined}
        />
      ))
    : null;
};
